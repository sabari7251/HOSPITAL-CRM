const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ModuleFederationPlugin = webpack.container.ModuleFederationPlugin;
const deps = require('./package.json').dependencies || {};

module.exports = (env, argv) => ({
  mode: argv.mode || 'development',
  entry: './src/index',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].[contenthash].js',
    chunkFilename: '[name].[contenthash].js',
    publicPath: process.env.VITE_PUBLIC_PATH || `http://localhost:${process.env.PORT || 3005}/`,
    clean: true,
  },

  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.jsx'],
    modules: [
      path.resolve(__dirname, 'node_modules'),
      path.resolve(__dirname, '../xo-knee-core/node_modules'),
      path.resolve(__dirname, '../xo-knee-shared-ui/node_modules'),
      'node_modules',
    ],
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@xo-knee/types': path.resolve(__dirname, '../xo-knee-core/src/core/types'),
      '@xo-knee/utils': path.resolve(__dirname, '../xo-knee-core/src/core/utils'),
      '@xo-knee/constants': path.resolve(__dirname, '../xo-knee-core/src/core/constants'),
      '@xo-knee/api-client': path.resolve(__dirname, '../xo-knee-core/src/core/api'),
      '@xo-knee/host-config/auth': path.resolve(__dirname, '../xo-knee-core/src/core/host-config/auth'),
      '@xo-knee/host-config': path.resolve(__dirname, '../xo-knee-core/src/core/host-config'),
      '@xo-knee/core/hooks': path.resolve(__dirname, '../xo-knee-core/src/core/hooks'),
      '@xo-knee/core/contexts': path.resolve(__dirname, '../xo-knee-core/src/core/contexts'),
      '@xo-knee/core/security': path.resolve(__dirname, '../xo-knee-core/src/core/security'),
      '@xo-knee/core/layouts': path.resolve(__dirname, '../xo-knee-core/src/core/layouts'),
      '@xo-knee/core/charts': path.resolve(__dirname, '../xo-knee-core/src/core/charts'),
      '@xo-knee/core/components': path.resolve(__dirname, '../xo-knee-core/src/core/components'),
      '@xo-knee/core': path.resolve(__dirname, '../xo-knee-core/src/core/index.ts'),
      '@xo-knee/shared-ui/components': path.resolve(__dirname, '../xo-knee-shared-ui/src/components'),
      '@xo-knee/shared-ui': path.resolve(__dirname, '../xo-knee-shared-ui/src'),
      '@xo-knee/shared/components': path.resolve(__dirname, '../xo-knee-shared-ui/src/components'),
      '@xo-knee/shared': path.resolve(__dirname, '../xo-knee-shared-ui/src'),
    },
  },

    resolveLoader: {
    modules: [
      path.resolve(__dirname, 'node_modules'),
      path.resolve(__dirname, '../xo-knee-core/node_modules'),
      path.resolve(__dirname, '../xo-knee-shared-ui/node_modules'),
      'node_modules',
    ],
  },
module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: {
          loader: require.resolve('ts-loader'),
          options: {
            transpileOnly: true,
          },
        },
        exclude: /node_modules/,
      },
      {
        test: /\.css$/,
        use: [require.resolve('style-loader'), require.resolve('css-loader')],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/i,
        type: 'asset/resource',
      },
    ],
  },

  devServer: {
    port: process.env.PORT || 3005,
    historyApiFallback: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
    },
  },

  plugins: [
    new ModuleFederationPlugin({
      // Federation container name the host references (remotes: { CRM: ... }).
      // Hardcoded so it never falls back to 'MFE' when MFE_NAME isn't loaded
      // from .env (the dev script doesn't inject dotenv).
      name: 'CRM',
      filename: 'remoteEntry.js',
      remoteType: 'var',
      
      exposes: {
        './App': './src/App',
        './nav': './src/nav',
        './routes': './src/routes',
        './hooks': './src/hooks',
        './services': './src/services',
      },

      // requiredVersion is intentionally omitted / false for @xo-knee/* and the
      // singleton context libs. The workspace deps are "workspace:*", which is
      // NOT valid semver — passing it as requiredVersion makes webpack reject
      // the host's shared copy ("Unsatisfied version 0.1.0 ... required
      // ^workspace:*") and fall back to a SECOND copy, giving a separate
      // react-singleton-context registry and breaking useContext. With no
      // requiredVersion the remote accepts whatever the host provides.
      shared: {
        '@xo-knee/core': { singleton: true, requiredVersion: false, eager: false },
        // Backs the registered singleton contexts (ConfigContext/ProfileContext)
        // in @xo-knee/core — must be one shared copy across host + remotes.
        'react-singleton-context': { singleton: true, requiredVersion: false, eager: false },
        // ApexCharts singletons — shared XO Charts lib loads them once app-wide.
        'apexcharts': { singleton: true, requiredVersion: false, eager: false },
        'react-apexcharts': { singleton: true, requiredVersion: false, eager: false },
        '@xo-knee/api-client': { singleton: true, requiredVersion: false, eager: false },
        '@xo-knee/types': { singleton: true, requiredVersion: false, eager: false },
        '@xo-knee/utils': { singleton: true, requiredVersion: false, eager: false },
        '@xo-knee/constants': { singleton: true, requiredVersion: false, eager: false },
        // CRITICAL: React, ReactDOM, and emotion MUST NOT be bundled with the remote entry.
        // Set eager: false so they are fetched from the host's shared scope BEFORE the remote is initialized.
        // This prevents "Cannot read properties of null" errors when the remote tries to use React hooks.
        'react': { singleton: true, requiredVersion: false, eager: false },
        'react-dom': { singleton: true, requiredVersion: false, eager: false },
        'react-router-dom': { singleton: true, requiredVersion: false, eager: false },
        '@mui/material': { singleton: true, requiredVersion: false, eager: false },
        '@mui/icons-material': { singleton: true, requiredVersion: false, eager: false },
        '@emotion/react': { singleton: true, requiredVersion: false, eager: false },
        '@emotion/styled': { singleton: true, requiredVersion: false, eager: false },
        '@tanstack/react-query': { singleton: true, requiredVersion: false, eager: false },
        'typedi': { singleton: true, requiredVersion: false, eager: false },
        'reflect-metadata': { singleton: true, requiredVersion: false, eager: false },
      },
    }),

    new HtmlWebpackPlugin({
      template: './public/index.html',
    }),

    // Browser bundles have no Node `process`. The CRM source reads
    // process.env.* (API base URLs, NODE_ENV), so replace process.env at build
    // time. Injecting the whole object covers every process.env.* access
    // (including any in bundled deps) and prevents "process is not defined".
    new webpack.DefinePlugin({
      'process.env': JSON.stringify({
        NODE_ENV: argv.mode || 'development',
        // xo-crm-service mounts resources under /api/v1/crm/* (port 8094).
        REACT_APP_CRM_API_BASE_URL:
          process.env.REACT_APP_CRM_API_BASE_URL || 'http://localhost:8094/api/v1/crm',
        REACT_APP_API_BASE_URL:
          process.env.REACT_APP_API_BASE_URL || 'http://localhost:8094/api/v1/crm',
      }),
    }),
  ],

  optimization: {
    // NOTE for Module Federation: the remote entry (remoteEntry.js) must be
    // self-contained — it carries the webpack runtime and assigns the `CRM`
    // container global synchronously when the host loads it. Do NOT use
    // runtimeChunk: 'single' here (it extracts the runtime into a separate file
    // the host never loads, so the container global is never set and the host
    // reports "ScriptExternalLoadError / missing remoteEntry"). Only split
    // async (lazy) chunks so the container entry stays whole.
    
    // CRITICAL: Prevent React and emotion from being bundled
    // These come from shared scope (host), not from node_modules
    usedExports: true,
    providedExports: true,
    moduleIds: 'deterministic',
    splitChunks: {
      chunks: 'async',
      cacheGroups: {
        // DO NOT bundle shared libraries - they come from host
        // Explicitly exclude React, ReactDOM, emotion, and other shared deps
        default: {
          minChunks: 2,
          priority: -20,
          reuseExistingChunk: true,
          // Exclude shared modules from bundling
          test(module) {
            const sharedModules = [
              'react', 'react-dom', 'react-router-dom',
              '@mui/material', '@mui/icons-material',
              '@emotion/react', '@emotion/styled',
              '@tanstack/react-query',
              '@xo-knee/core', '@xo-knee/api-client', '@xo-knee/types',
              '@xo-knee/utils', '@xo-knee/constants',
              'react-singleton-context', 'apexcharts', 'react-apexcharts',
              'typedi', 'reflect-metadata',
            ];
            return !sharedModules.some(mod => module.nameForCondition && module.nameForCondition() && module.nameForCondition().includes(mod));
          },
        },
        // Only bundle truly private vendor code (non-shared node_modules)
        vendor: {
          test(module) {
            const sharedModules = [
              'react', 'react-dom', 'react-router-dom',
              '@mui/material', '@mui/icons-material',
              '@emotion/react', '@emotion/styled',
              '@tanstack/react-query',
              '@xo-knee/core', '@xo-knee/api-client', '@xo-knee/types',
              '@xo-knee/utils', '@xo-knee/constants',
              'react-singleton-context', 'apexcharts', 'react-apexcharts',
              'typedi', 'reflect-metadata',
            ];
            // Only include non-shared node_modules
            if (!module.context || !module.context.includes('node_modules')) return false;
            return !sharedModules.some(mod => module.nameForCondition && module.nameForCondition() && module.nameForCondition().includes(mod));
          },
          name: 'vendors',
          priority: 10,
          chunks: 'async',
          reuseExistingChunk: true,
        },
      },
    },
  },

  devtool: argv.mode === 'production' ? 'source-map' : 'cheap-module-source-map',
});
