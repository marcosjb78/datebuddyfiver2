module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { 
        jsxImportSource: undefined,
        lazyImports: true,
        native: {
          disableImportExportTransform: true,
        },
      }],
    ],
    plugins: [
      // Reanimated plugin should be last
      'react-native-reanimated/plugin',
    ],
    env: {
      production: {
        plugins: [
          'transform-remove-console',
          ['transform-remove-debugger'],
        ],
      },
    },
  };
};