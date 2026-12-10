const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const { ModuleFederationPlugin } = require('webpack').container;
const { envDefinePlugin } = require('./webpack.env.cjs');
const deps = require('./package.json').dependencies;

// Sequential port mapping: 3000 (host), 3001-3017 (18 modules)
// OPD MFE remote (xo-knee-opd). Override URL via MFE_OPD_URL.
const OPD_REMOTE_URL =
  process.env.MFE_OPD_URL || 'http://localhost:3019/remoteEntry.js';

// PHYSIO MFE remote (xo-knee-physio). Override URL via MFE_PHYSIO_URL.
const PHYSIO_REMOTE_URL =
  process.env.MFE_PHYSIO_URL || 'http://localhost:3002/remoteEntry.js';

// Reports & Analytics MFE remote (xo-knee-reports-analytics).
const ANALYTICS_REMOTE_URL =
  process.env.MFE_ANALYTICS_URL || 'http://localhost:3003/remoteEntry.js';

// Maintenance MFE remote (xo-knee-maintenance). Override URL via MFE_MAINT_URL.
const MAINT_REMOTE_URL =
  process.env.MFE_MAINT_URL || 'http://localhost:3004/remoteEntry.js';

// CRM MFE remote (xo-knee-crm). Override URL via MFE_CRM_URL.
const CRM_REMOTE_URL =
  process.env.MFE_CRM_URL || 'http://localhost:3005/remoteEntry.js';

// IP MFE remote (xo-knee-ip). Override URL via MFE_IP_URL.
const IP_REMOTE_URL =
  process.env.MFE_IP_URL || 'http://localhost:3006/remoteEntry.js';

// PES MFE remote (xo-knee-pes). Override URL via MFE_PES_URL.
const PES_REMOTE_URL =
  process.env.MFE_PES_URL || 'http://localhost:3007/remoteEntry.js';

// PULMONARY MFE remote (xo-knee-pulmonary-testing). Override URL via MFE_PULMONARY_URL.
const PULMONARY_REMOTE_URL =
  process.env.MFE_PULMONARY_URL || 'http://localhost:3008/remoteEntry.js';

// PACS MFE remote (xo-knee-pacs). Override URL via MFE_PACS_URL.
const PACS_REMOTE_URL =
  process.env.MFE_PACS_URL || 'http://localhost:3009/remoteEntry.js';

// LIMS MFE remote (xo-knee-lims). Override URL via MFE_LIMS_URL.
const LIMS_REMOTE_URL =
  process.env.MFE_LIMS_URL || 'http://localhost:3010/remoteEntry.js';

// CSSD MFE remote (xo-knee-cssd). Override URL via MFE_CSSD_URL.
const CSSD_REMOTE_URL =
  process.env.MFE_CSSD_URL || 'http://localhost:3011/remoteEntry.js';

// REHAB MFE remote (xo-knee-rehab-centre). Override URL via MFE_REHAB_URL.
const REHAB_REMOTE_URL =
  process.env.MFE_REHAB_URL || 'http://localhost:3012/remoteEntry.js';

// Asset Management MFE remote (xo-knee-asset-management). Override via MFE_ASSETS_URL.
const ASSETS_REMOTE_URL =
  process.env.MFE_ASSETS_URL || 'http://localhost:3013/remoteEntry.js';

// Supply Chain MFE remote (xo-knee-supply-chain). Override URL via MFE_SUPPLY_URL.
const SUPPLY_REMOTE_URL =
  process.env.MFE_SUPPLY_URL || 'http://localhost:3014/remoteEntry.js';

// PROM (Patient-Reported Outcome Measures) MFE remote (xo-knee-prom).
// Override URL via MFE_PROM_URL.
const PROM_REMOTE_URL =
  process.env.MFE_PROM_URL || 'http://localhost:3015/remoteEntry.js';

// Human Resources MFE remote (xo-knee-hr). Override URL via MFE_HR_URL.
const HR_REMOTE_URL =
  process.env.MFE_HR_URL || 'http://localhost:3016/remoteEntry.js';

// HIS (Hospital Information System) MFE remote (xo-knee-his). Override URL via MFE_HIS_URL.
const HIS_REMOTE_URL =
  process.env.MFE_HIS_URL || 'http://localhost:3018/remoteEntry.js';

// Billing MFE remote (xo-knee-billing-finance). Override URL via MFE_BILLING_URL.
const BILLING_REMOTE_URL =
  process.env.MFE_BILLING_URL || 'http://localhost:3017/remoteEntry.js';

module.exports = {
  mode: 'development',
  entry: './src/main.tsx',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js',
    chunkFilename: '[name].chunk.js',
    publicPath: '/',
  },
  devServer: {
    port: 3000,
    historyApiFallback: {
      rewrites: [
        { from: /^\/$/, to: '/index.html' },
        { from: /^\/(?!api\/).*$/, to: '/index.html' },
      ],
    },
    hot: true,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization',
    },
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        pathRewrite: { '^/api': '/api' },
      },
    },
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
      '@xo-knee/enterprise-admin': path.resolve(__dirname, 'src/stubs/enterprise-admin.tsx'),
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
    envDefinePlugin('development'),
    // Module Federation host. Loads MFE remotes at runtime. Billing is the
    // pilot remote; add more remotes here (or migrate to the manifest loader)
    // as other modules are federated.
    new ModuleFederationPlugin({
      name: 'host',
      remotes: {
        BILLING: `BILLING@${BILLING_REMOTE_URL}`,
        HR: `HR@${HR_REMOTE_URL}`,
        CRM: `CRM@${CRM_REMOTE_URL}`,
        ASSETS: `ASSETS@${ASSETS_REMOTE_URL}`,
        PROM: `PROM@${PROM_REMOTE_URL}`,
        HIS: `HIS@${HIS_REMOTE_URL}`,
        OPD: `OPD@${OPD_REMOTE_URL}`,
        ANALYTICS: `ANALYTICS@${ANALYTICS_REMOTE_URL}`,
        SUPPLY: `SUPPLY@${SUPPLY_REMOTE_URL}`,
        MAINT: `MAINT@${MAINT_REMOTE_URL}`,
        PES: `PES@${PES_REMOTE_URL}`,
        PHYSIO: `PHYSIO@${PHYSIO_REMOTE_URL}`,
        IP: `IP@${IP_REMOTE_URL}`,
        CSSD: `CSSD@${CSSD_REMOTE_URL}`,
        PULMONARY: `PULMONARY@${PULMONARY_REMOTE_URL}`,
        LIMS: `LIMS@${LIMS_REMOTE_URL}`,
        PACS: `PACS@${PACS_REMOTE_URL}`,
        REHAB: `REHAB@${REHAB_REMOTE_URL}`,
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
        // @xo-knee/core MUST be a shared singleton so MFE remotes consume the
        // host's copy — one BootContext instance — making useBoot() work with
        // the host's BootProvider. Aliased to dist above so it's resolvable. It
        // reaches the host graph via @xo-knee/host-config (which imports core),
        // so NO eager needed — eager would drag core's react import into the
        // synchronous graph and break ("not available for eager consumption").
        // requiredVersion:false because the workspace version isn't real semver.
        '@xo-knee/core': { singleton: true, requiredVersion: false },
        // react-singleton-context backs the registered singleton contexts in
        // @xo-knee/core; one shared singleton across host + remotes.
        'react-singleton-context': { singleton: true, requiredVersion: false },
        // ApexCharts (used by the shared XO Charts lib in @xo-knee/core) — one
        // singleton so it loads ONCE across host + all MFEs, not per-remote.
        'apexcharts': { singleton: true, requiredVersion: false },
        'react-apexcharts': { singleton: true, requiredVersion: false },
      },
    }),
    new HtmlWebpackPlugin({
      template: './public/index.html',
      // favicon: './public/favicon.ico',  // TODO: add favicon
    }),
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
  devtool: 'source-map',
};
