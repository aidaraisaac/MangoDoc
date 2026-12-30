const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Autorise Expo / Metro à embarquer les modèles ONNX hors-ligne
config.resolver.assetExts.push('onnx', 'ort');

module.exports = config;
