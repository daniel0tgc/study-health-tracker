const path = require('path');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return [
    // Main process
    {
      mode: argv.mode || 'development',
      entry: './src/main/main.ts',
      target: 'electron-main',
      module: {
        rules: [
          {
            test: /\.ts$/,
            include: /src\/main/,
            use: [{ loader: 'ts-loader' }],
          },
        ],
      },
      output: {
        path: path.resolve(__dirname, 'dist/main'),
        filename: 'main.js',
      },
      resolve: {
        extensions: ['.ts', '.js'],
      },
      node: {
        __dirname: false,
        __filename: false,
      },
    },
    // Preload script
    {
      mode: argv.mode || 'development',
      entry: './src/main/preload.ts',
      target: 'electron-preload',
      module: {
        rules: [
          {
            test: /\.ts$/,
            include: /src\/main/,
            use: [{ loader: 'ts-loader' }],
          },
        ],
      },
      output: {
        path: path.resolve(__dirname, 'dist/main'),
        filename: 'preload.js',
      },
      resolve: {
        extensions: ['.ts', '.js'],
      },
    },
    // Renderer process
    {
      mode: argv.mode || 'development',
      entry: './src/renderer/index.tsx',
      target: 'electron-renderer',
      devtool: isProduction ? false : 'source-map',
      module: {
        rules: [
          {
            test: /\.tsx?$/,
            include: /src\/renderer/,
            use: [{ loader: 'ts-loader' }],
          },
          {
            test: /\.css$/,
            use: ['style-loader', 'css-loader', 'postcss-loader'],
          },
        ],
      },
      output: {
        path: path.resolve(__dirname, 'dist/renderer'),
        filename: 'index.js',
      },
      resolve: {
        extensions: ['.ts', '.tsx', '.js', '.jsx'],
      },
      plugins: [
        // Copy HTML file
        {
          apply: (compiler) => {
            compiler.hooks.afterEmit.tap('CopyHtmlPlugin', () => {
              const fs = require('fs');
              const srcHtml = path.join(__dirname, 'src/renderer/index.html');
              const destHtml = path.join(__dirname, 'dist/renderer/index.html');
              if (fs.existsSync(srcHtml)) {
                fs.copyFileSync(srcHtml, destHtml);
              }
            });
          },
        },
      ],
    },
  ];
};
