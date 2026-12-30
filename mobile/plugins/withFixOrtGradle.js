const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * Correctif Gradle 9 (Expo SDK 58) pour onnxruntime-react-native 1.24.3 :
 * `org.gradle.util.VersionNumber` a été supprimé dans Gradle 9, ce qui fait
 * échouer l'évaluation de `android/build.gradle` à la ligne 250.
 * On remplace cette vérification par `REACT_NATIVE_MINOR_VERSION < 71`,
 * déjà calculée quelques lignes plus haut dans le même fichier.
 */
function withFixOrtGradle(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const projectRoot = modConfig.modRequest.projectRoot;
      const gradleFile = path.join(
        projectRoot,
        'node_modules',
        'onnxruntime-react-native',
        'android',
        'build.gradle'
      );

      if (!fs.existsSync(gradleFile)) {
        console.warn('[withFixOrtGradle] Fichier introuvable :', gradleFile);
        return modConfig;
      }

      const original = fs.readFileSync(gradleFile, 'utf8');
      const target = 'VersionNumber.parse(REACT_NATIVE_VERSION) < VersionNumber.parse("0.71")';
      const replacement = 'REACT_NATIVE_MINOR_VERSION < 71';

      if (original.includes(target)) {
        const updated = original.replace(target, replacement);
        fs.writeFileSync(gradleFile, updated, 'utf8');
        console.log('[withFixOrtGradle] Patch Gradle 9 appliqué à onnxruntime-react-native/android/build.gradle');
      } else {
        console.log('[withFixOrtGradle] Déjà patché ou ligne non trouvée.');
      }

      return modConfig;
    },
  ]);
}

module.exports = withFixOrtGradle;
