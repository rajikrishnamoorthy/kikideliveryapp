const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add web support
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Add resolver alias for web compatibility and AWS SDK support
config.resolver.alias = {
  'react-native': 'react-native-web',
  // AWS SDK polyfills for React Native
  'crypto': 'react-native-crypto',
  'stream': 'stream-browserify',
  'buffer': '@craftzdog/react-native-buffer',
};

// Ensure proper module resolution for web and AWS SDK
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

// Add support for AWS SDK modules
config.resolver.sourceExts = [...config.resolver.sourceExts, 'mjs'];

// Handle AWS SDK and other Node.js modules
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Let Metro handle AWS SDK modules properly
  if (moduleName.startsWith('@aws-sdk/')) {
    return context.resolveRequest(context, moduleName, platform);
  }
  
  // Default resolution
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
