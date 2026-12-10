const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const { envDefinePlugin } = require('./webpack.env.cjs');
const deps = require('./package.json').dependencies;

// Billing MFE remote. In production set MFE_BILLING_URL to the deployed remoteEntry.
const BILLING_REMOTE_URL =
  process.env.MFE_BILLING_URL || 'http://localhost:3018/remoteEntry.js';

// HR MFE remote. In production set MFE_HR_URL to the deployed remoteEntry.
const HR_REMOTE_URL =
  process.env.MFE_HR_URL || 'http://localhost:3019/remoteEntry.js';

// CRM MFE remote. In production set MFE_CRM_URL to the deployed remoteEntry.
const CRM_REMOTE_URL =
  process.env.MFE_CRM_URL || 'http://localhost:3005/remoteEntry.js';

module.exports = {
  mode: 'production',
  entry: './src/main.tsx',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash].js',
    chunkFilename: '[name].[contenthash].chunk.js',
    // Absolute public path so bundle/asset URLs resolve from the site root
    // regardless of route depth (e.g. reloading /MHG/modules must still load
    // /main.[hash].js, not /MHG/main.[hash].js). Fixes white-page-on-reload.
    publicPath: '/',
    clean: true,
  },
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx'],
    modules: ['node_modules', path.resolve(__dirname, '../node_modules')],
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@xo-knee/shared-ui/components': path.resolve(__dirname, '../xo-knee-shared-ui/src/components'),
      '@xo-knee/shared-ui': path.resolve(__dirname, '../xo-knee-shared-ui/src'),
      '@xo-knee/shared/components': path.resolve(__dirname, '../xo-knee-shared-ui/src/components'),
      '@xo-knee/shared': path.resolve(__dirname, '../xo-knee-shared-ui/src'),
      '@xo-knee/host-config/auth': path.resolve(__dirname, 'src/core/host-config/auth'),
      '@xo-knee/host-config': path.resolve(__dirname, 'src/core/host-config'),
      '@xo-knee/types': path.resolve(__dirname, 'src/core/types'),
      '@xo-knee/utils': path.resolve(__dirname, 'src/core/utils'),
      '@xo-knee/constants': path.resolve(__dirname, 'src/core/constants'),
      '@xo-knee/api-client': path.resolve(__dirname, 'src/core/api'),
      '@xo-knee/core/hooks': path.resolve(__dirname, 'src/core/hooks'),
      '@xo-knee/core/contexts': path.resolve(__dirname, 'src/core/contexts'),
      '@xo-knee/core/security': path.resolve(__dirname, 'src/core/security'),
      '@xo-knee/core/layouts': path.resolve(__dirname, 'src/core/layouts'),
      '@xo-knee/core/charts': path.resolve(__dirname, 'src/core/charts'),
      '@xo-knee/core/components': path.resolve(__dirname, 'src/core/components'),
      '@xo-knee/core/host-config': path.resolve(__dirname, 'src/core/host-config'),
      '@xo-knee/core': path.resolve(__dirname, 'src/core/index.ts'),
      '@xo-knee/enterprise-admin': path.resolve(__dirname, 'src/stubs/enterprise-admin.tsx'),
    },
  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              ['@babel/preset-env', { targets: { browsers: ['last 2 versions'] } }],
              '@babel/preset-react',
              '@babel/preset-typescript',
            ],
          },
        },
      },
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/i,
        type: 'asset',
      },
    ],
  },
  plugins: [
    envDefinePlugin('production'),
    new ModuleFederationPlugin({
      name: 'host',
      remotes: {
        BILLING: `BILLING@${BILLING_REMOTE_URL}`,
        HR: `HR@${HR_REMOTE_URL}`,
        CRM: `CRM@${CRM_REMOTE_URL}`,
      },
      shared: {
        react: { singleton: true, strictVersion: false, requiredVersion: deps.react },
        'react-dom': { singleton: true, strictVersion: false, requiredVersion: deps['react-dom'] },
        'react-router-dom': { singleton: true, strictVersion: false, requiredVersion: deps['react-router-dom'] },
        '@mui/material': { singleton: true, strictVersion: false, requiredVersion: deps['@mui/material'] },
        '@mui/icons-material': { singleton: true, strictVersion: false, requiredVersion: deps['@mui/icons-material'] },
        '@emotion/react': { singleton: true, strictVersion: false },
        '@emotion/styled': { singleton: true, strictVersion: false },
        'lucide-react': { singleton: false, strictVersion: false, requiredVersion: deps['lucide-react'] },
      },
    }),
    new HtmlWebpackPlugin({
      template: './public/index.html',
      // favicon: './public/favicon.ico',  // TODO: add favicon
      minify: {
        removeComments: true,
        collapseWhitespace: true,
        removeAttributeQuotes: true,
      },
    }),
    // Copy static assets (logo, images, runtime config) into the build output
    // so paths like /assets/logo/xolabslogo.png resolve at runtime.
    new CopyPlugin({
      patterns: [
        {
          from: 'public/assets',
          to: 'assets',
          noErrorOnMissing: true,
        },
      ],
    }),
    // FederatedTypesPlugin will be enabled when federation is properly configured
    // new FederatedTypesPlugin({
    //   federationConfig: require('./webpack.federation.cjs'),
    // }),
  ],
  optimization: {
    minimize: true,
    minimizer: [new TerserPlugin()],
    runtimeChunk: 'single',
    splitChunks: {
      chunks: 'all',
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          priority: 10,
        },
        common: {
          minChunks: 2,
          priority: 5,
          reuseExistingChunk: true,
        },
      },
    },
  },
};
