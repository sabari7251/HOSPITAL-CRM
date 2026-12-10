const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  mode: 'development',
  entry: './src/showcase/index.tsx',
  output: {
    path: path.resolve(__dirname, 'dist-showcase'),
    filename: 'showcase.bundle.js',
    publicPath: '/',
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js', '.jsx'],
    modules: ['node_modules', path.resolve(__dirname, '../node_modules')],
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@xo-knee/types': path.resolve(__dirname, '../xo-knee-core/src/core/types'),
      '@xo-knee/utils': path.resolve(__dirname, '../xo-knee-core/src/core/utils'),
      '@xo-knee/constants': path.resolve(__dirname, '../xo-knee-core/src/core/constants'),
      '@xo-knee/api-client': path.resolve(__dirname, '../xo-knee-core/src/core/api'),
      '@xo-knee/host-config/security/auditLogger': path.resolve(__dirname, 'src/showcase/mocks/auditLogger.ts'),
      '@xo-knee/host-config/security': path.resolve(__dirname, '../xo-knee-core/src/core/host-config/security'),
      '@xo-knee/host-config/theme/ThemeController': path.resolve(__dirname, 'src/showcase/mocks/ThemeController.ts'),
      '@xo-knee/host-config/theme': path.resolve(__dirname, '../xo-knee-core/src/core/host-config/theme'),
      '@xo-knee/host-config/auth': path.resolve(__dirname, 'src/showcase/mocks/auth.ts'),
      '@xo-knee/host-config': path.resolve(__dirname, '../xo-knee-core/src/core/host-config'),
      '@xo-knee/core/hooks': path.resolve(__dirname, '../xo-knee-core/src/core/hooks'),
      '@xo-knee/core/contexts': path.resolve(__dirname, '../xo-knee-core/src/core/contexts'),
      '@xo-knee/core': path.resolve(__dirname, '../xo-knee-core/src/core/index.ts'),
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
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      templateContent: `
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8" />
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />
            <title>XO-Knees Design System Showcase</title>
            <style>
              :root {
                --brand-main: #0f172a;
                --surface-background: #f8fafc;
                --radius-md: 6px;
                --radius-lg: 12px;
              }
              body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
            </style>
          </head>
          <body>
            <div id="root"></div>
          </body>
        </html>
      `,
    }),
  ],
  devServer: {
    port: process.env.PORT ? parseInt(process.env.PORT) : 3001,
    hot: true,
    historyApiFallback: true,
  },

};
