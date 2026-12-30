const fs = require('fs');
const path = require('path');

const modelPath = path.join(__dirname, '..', 'assets', 'model', 'mango_model.onnx');
const metaPath = path.join(__dirname, '..', 'assets', 'model', 'model_meta.json');
const targetPath = path.join(__dirname, '..', 'src', 'services', 'modelAsset.ts');

if (!fs.existsSync(modelPath)) {
  console.error('❌ Fichier introuvable :', modelPath);
  console.error('   Copie d’abord mango_model.onnx et model_meta.json dans mobile/assets/model/.');
  process.exit(1);
}

const sizeMb = (fs.statSync(modelPath).size / (1024 * 1024)).toFixed(2);
if (fs.existsSync(metaPath)) {
  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  meta.ready = true;
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2) + '\n', 'utf8');
  console.log(`✅ model_meta.json vérifié (classes: ${meta.num_classes}, input: ${meta.input_size}x${meta.input_size})`);
}

const content = `/**
 * Référence vers le modèle ONNX embarqué dans le bundle mobile.
 * Généré automatiquement par \`npm run register-model\`.
 */
export const MODEL_ASSET_MODULE: number | null = require('../../assets/model/mango_model.onnx');
`;
fs.writeFileSync(targetPath, content, 'utf8');
console.log(`✅ Modèle activé : mango_model.onnx (${sizeMb} Mo)`);
console.log('   Prochaine étape : eas build --profile development --platform android (ou preview pour APK autonome).');
