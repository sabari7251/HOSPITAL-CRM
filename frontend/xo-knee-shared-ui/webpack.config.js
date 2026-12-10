const path = require('path');

module.exports = {
  entry: './src/index.ts',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'index.js',
    library: {
      type: 'umd',
      name: 'xoKneeShared',
    },
    globalObject: 'this',
  },
  resolve: {
    extensions: ['.ts', '.tsx', '.js', '.jsx'],
    modules: [
      path.resolve(__dirname, 'node_modules'),
      path.resolve(__dirname, '../xo-knee-core/node_modules'),
      'node_modules',
    ],
    alias: {
      '@xo-knee/types': path.resolve(__dirname, '../xo-knee-core/src/core/types'),
      '@xo-knee/utils': path.resolve(__dirname, '../xo-knee-core/src/core/utils'),
      '@xo-knee/constants': path.resolve(__dirname, '../xo-knee-core/src/core/constants'),
      '@xo-knee/api-client': path.resolve(__dirname, '../xo-knee-core/src/core/api'),
      '@xo-knee/host-config/auth': path.resolve(__dirname, '../xo-knee-core/src/core/host-config/auth'),
      '@xo-knee/host-config': path.resolve(__dirname, '../xo-knee-core/src/core/host-config'),
      '@xo-knee/core/hooks': path.resolve(__dirname, '../xo-knee-core/src/core/hooks'),
      '@xo-knee/core/contexts': path.resolve(__dirname, '../xo-knee-core/src/core/contexts'),

      '@': path.resolve(__dirname, 'src'),
      '@xo-knee/shared-ui/data': path.resolve(__dirname, 'src/data'),
      '@xo-knee/shared-ui/components': path.resolve(__dirname, 'src/components'),
      '@xo-knee/shared-ui': path.resolve(__dirname, 'src'),
      '@xo-knee/shared/data': path.resolve(__dirname, 'src/data'),
      '@xo-knee/shared/components': path.resolve(__dirname, 'src/components'),
      '@xo-knee/shared': path.resolve(__dirname, 'src'),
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
              '@babel/preset-env',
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
    ],
  },
  externals: {
    react: 'react',
    'react-dom': 'react-dom',
  },
  devtool: 'source-map',
};
