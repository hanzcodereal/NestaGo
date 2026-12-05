const ReactCompilerConfig = {
  target: '19',
};
const workletsPluginOptions = {
  bundleMode: true,
  strictGlobal: true,
  importForwarding: { moduleNames: ['cheerio'] },
};
module.exports = {
  presets: [
    [
      'babel-preset-expo',
      {
        reanimated: false,
        worklets: false,
      },
    ],
  ],
  env: {
    production: {
      plugins: ['react-native-paper/babel'],
    },
  },
  plugins: [
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: [
          '.js',
          '.jsx',
          '.ts',
          '.tsx',
          '.ios.js',
          '.android.js',
          '.ios.tsx',
          '.android.tsx',
          '.ios.ts',
          '.android.ts',
          '.json',
          '.md',
          '.txt',
        ],
        alias: {
          '@': './src',
          '@root': '.',
          '@component': './src/component',
          '@utils': './src/utils',
          '@assets': './src/assets',
          '@types': './src/types',
          '@hooks': './src/hooks',
          '@misc': './src/misc',
        },
      },
    ],
    [
      'babel-plugin-inline-import',
      {
        extensions: ['.md', '.txt'],
      },
    ],
    ['react-native-worklets/plugin', workletsPluginOptions],
  ],
};
