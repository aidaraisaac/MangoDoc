const { withDangerousMod } = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * Correctifs Expo SDK 58 / React Native 0.88 / Gradle 9 pour onnxruntime-react-native 1.24.3 :
 * 1. `android/build.gradle` : `org.gradle.util.VersionNumber` a été supprimé dans Gradle 9.
 *    On le remplace par `REACT_NATIVE_MINOR_VERSION < 71` déjà défini dans le fichier.
 * 2. `OnnxruntimeModule.java` : en mode Bridgeless (RN 0.88), `getCatalystInstance()` est
 *    déprécié/désactivé. On appelle directement `getReactApplicationContext().getJSCallInvokerHolder()`
 *    et on journalise les exceptions avec `android.util.Log.e` au lieu d'échouer silencieusement.
 */
function withFixOrtGradle(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const projectRoot = modConfig.modRequest.projectRoot;
      const ortAndroidDir = path.join(
        projectRoot,
        'node_modules',
        'onnxruntime-react-native',
        'android'
      );

      // 1. Patch Gradle 9 (VersionNumber supprimé)
      const gradleFile = path.join(ortAndroidDir, 'build.gradle');
      if (fs.existsSync(gradleFile)) {
        const original = fs.readFileSync(gradleFile, 'utf8');
        const target = 'VersionNumber.parse(REACT_NATIVE_VERSION) < VersionNumber.parse("0.71")';
        const replacement = 'REACT_NATIVE_MINOR_VERSION < 71';
        if (original.includes(target)) {
          fs.writeFileSync(gradleFile, original.replace(target, replacement), 'utf8');
          console.log('[withFixOrtGradle] Patch Gradle 9 appliqué à build.gradle');
        }
      } else {
        console.warn('[withFixOrtGradle] Fichier introuvable :', gradleFile);
      }

      // 2. Patch OnnxruntimeModule.java (Bridgeless + logs d'erreur explicites)
      const moduleJava = path.join(
        ortAndroidDir,
        'src',
        'main',
        'java',
        'ai',
        'onnxruntime',
        'reactnative',
        'OnnxruntimeModule.java'
      );
      if (fs.existsSync(moduleJava)) {
        let java = fs.readFileSync(moduleJava, 'utf8');
        let modified = false;

        const catalystCall = 'getReactApplicationContext().getCatalystInstance().getJSCallInvokerHolder()';
        const directCall = 'getReactApplicationContext().getJSCallInvokerHolder()';
        if (java.includes(catalystCall)) {
          java = java.replace(catalystCall, directCall);
          modified = true;
        }

        const silentCatchRe = /\}\s*catch\s*\(Exception\s+e\)\s*\{\s*return\s+false;\s*\}/;
        const loggedCatch = `} catch (Throwable e) {\n      android.util.Log.e("OnnxruntimeModule", "install() failed", e);\n      return false;\n    }`;
        if (silentCatchRe.test(java)) {
          java = java.replace(silentCatchRe, loggedCatch);
          modified = true;
        }

        if (modified) {
          fs.writeFileSync(moduleJava, java, 'utf8');
          console.log('[withFixOrtGradle] Patch Bridgeless appliqué à OnnxruntimeModule.java');
        }
      } else {
        console.warn('[withFixOrtGradle] Fichier introuvable :', moduleJava);
      }

      return modConfig;
    },
  ]);
}

module.exports = withFixOrtGradle;
