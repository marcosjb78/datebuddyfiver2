const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Enable tree shaking for better performance
config.transformer.minifierConfig = {
  keep_fnames: true,
  mangle: {
    keep_fnames: true,
  },
};

// Optimize bundle splitting
config.cacheStores = [
  new (require('metro-cache/src/stores/FileStore'))({
    root: require('path').join(__dirname, '.metro-cache'),
  }),
];

// Optimize resolver for faster module resolution
config.resolver.platforms = ['native', 'web', 'ios', 'android'];
config.resolver.alias = {
  '@': __dirname,
};

module.exports = config;