import { NativeModules } from 'react-native';
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import * as ImageManipulator from 'expo-image-manipulator';
import * as jpeg from 'jpeg-js';
import { CLASS_ORDER_DEFAULT } from '../data/diseases';
import {
  ClassPrediction,
  EngineStatus,
  MangoClassId,
  ModelMeta,
  PredictionResult,
} from '../types';
import { MODEL_ASSET_MODULE } from './modelAsset';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const RAW_META = require('../../assets/model/model_meta.json') as ModelMeta;

interface OrtModule {
  InferenceSession: {
    create: (path: string) => Promise<OrtSession>;
  };
  Tensor: new (type: string, data: Float32Array, dims: number[]) => unknown;
}

interface OrtSession {
  inputNames: string[];
  outputNames: string[];
  run: (feeds: Record<string, unknown>) => Promise<Record<string, { data: Float32Array | number[] }>>;
}

let cachedOrt: OrtModule | null | undefined;
let cachedSession: OrtSession | null = null;
let loadError: string | null = null;

function hasNativeOnnxRuntime(): boolean {
  const g = globalThis as { OrtApi?: unknown };
  if (typeof g.OrtApi !== 'undefined') return true;
  const nativeMod = NativeModules?.Onnxruntime as { install?: unknown } | null | undefined;
  return Boolean(nativeMod && typeof nativeMod.install === 'function');
}

function getOrtModule(): OrtModule | null {
  if (cachedOrt !== undefined) return cachedOrt;
  // Important : ne JAMAIS faire require('onnxruntime-react-native') dans Expo Go,
  // car lib/binding.ts appelle NativeModules.Onnxruntime.install() dès l'import.
  if (!hasNativeOnnxRuntime()) {
    cachedOrt = null;
    return null;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('onnxruntime-react-native') as Partial<OrtModule>;
    if (
      typeof mod?.InferenceSession?.create === 'function' &&
      typeof mod?.Tensor === 'function'
    ) {
      cachedOrt = mod as OrtModule;
      return cachedOrt;
    }
    cachedOrt = null;
  } catch {
    cachedOrt = null;
  }
  return cachedOrt;
}

function getModelMeta(): ModelMeta {
  return {
    ...RAW_META,
    input_size: RAW_META.input_size || 224,
    mean: RAW_META.mean?.length === 3 ? RAW_META.mean : [0.485, 0.456, 0.406],
    std: RAW_META.std?.length === 3 ? RAW_META.std : [0.229, 0.224, 0.225],
    class_names:
      RAW_META.class_names?.length > 0 ? RAW_META.class_names : CLASS_ORDER_DEFAULT,
    num_classes:
      RAW_META.class_names?.length > 0
        ? RAW_META.class_names.length
        : CLASS_ORDER_DEFAULT.length,
  };
}

export function getEngineStatus(): EngineStatus {
  const ort = getOrtModule();
  const meta = getModelMeta();
  const isOnnxNativeAvailable = Boolean(ort);
  const isModelBundled = MODEL_ASSET_MODULE !== null;
  const isModelLoaded = Boolean(cachedSession);

  if (isOnnxNativeAvailable && isModelBundled) {
    return {
      engine: 'onnx-native',
      isOnnxNativeAvailable,
      isModelBundled,
      isModelLoaded,
      statusLabel: isModelLoaded
        ? 'IA ONNX prête (100 % hors-ligne)'
        : loadError
          ? `Erreur chargement ONNX : ${loadError}`
          : 'Modèle ONNX prêt à être chargé',
      detailMessage:
        'Le modèle s’exécute directement sur le processeur du téléphone via ONNX Runtime, sans aucune connexion Internet.',
      meta,
    };
  }

  if (!isOnnxNativeAvailable && isModelBundled) {
    return {
      engine: 'demo',
      isOnnxNativeAvailable,
      isModelBundled,
      isModelLoaded: false,
      statusLabel: 'Expo Go détecté — mode démo actif',
      detailMessage:
        'Le modèle mango_model.onnx est bien présent, mais Expo Go n’inclut pas onnxruntime-react-native. Compile un Development Build ou APK via EAS Build pour activer l’inférence hors-ligne.',
      meta,
    };
  }

  return {
    engine: 'demo',
    isOnnxNativeAvailable,
    isModelBundled,
    isModelLoaded: false,
    statusLabel: 'En attente du modèle entraîné (mode démo)',
    detailMessage:
      'Entraîne le modèle avec notebooks/02_train_colab_mobilenetv3.ipynb sur Google Colab, copie mango_model.onnx et model_meta.json dans mobile/assets/model/, lance `npm run register-model`, puis compile via EAS Build.',
    meta,
  };
}

export async function initClassifier(): Promise<EngineStatus> {
  const ort = getOrtModule();
  if (!ort || MODEL_ASSET_MODULE === null) {
    return getEngineStatus();
  }
  if (cachedSession) {
    return getEngineStatus();
  }

  try {
    const asset = Asset.fromModule(MODEL_ASSET_MODULE);
    await asset.downloadAsync();
    const rawUri = asset.localUri ?? asset.uri;
    if (!rawUri) {
      throw new Error('Chemin local du modèle ONNX introuvable.');
    }
    // onnxruntime-react-native attend un chemin fichier sans préfixe file:// sur certains OS
    const modelPath = rawUri.startsWith('file://') ? rawUri.replace('file://', '') : rawUri;
    cachedSession = await ort.InferenceSession.create(modelPath);
    loadError = null;
  } catch (err) {
    loadError = err instanceof Error ? err.message : String(err);
    cachedSession = null;
  }

  return getEngineStatus();
}

function softmax(logits: ArrayLike<number>): number[] {
  let maxVal = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    if (logits[i] > maxVal) maxVal = logits[i];
  }
  const exps = new Array<number>(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) {
    const e = Math.exp(logits[i] - maxVal);
    exps[i] = e;
    sum += e;
  }
  return exps.map((e) => (sum > 0 ? e / sum : 0));
}

/**
 * Redimensionne l'image à `inputSize x inputSize`, décode le JPEG en RGBA,
 * puis convertit vers un Float32Array NCHW [1, 3, H, W] normalisé ImageNet.
 */
async function preprocessImageToNCHW(
  imageUri: string,
  meta: ModelMeta
): Promise<Float32Array> {
  const size = meta.input_size;
  const resized = await ImageManipulator.manipulateAsync(
    imageUri,
    [{ resize: { width: size, height: size } }],
    { format: ImageManipulator.SaveFormat.JPEG, compress: 0.95 }
  );

  const file = new File(resized.uri);
  const jpegBytes = await file.bytes();
  const decoded = jpeg.decode(jpegBytes, { useTArray: true, formatAsRGBA: true });

  const pixels = decoded.data; // Uint8Array RGBA [size * size * 4]
  const area = size * size;
  const tensorData = new Float32Array(3 * area);
  const [meanR, meanG, meanB] = meta.mean;
  const [stdR, stdG, stdB] = meta.std;

  for (let i = 0; i < area; i++) {
    const offset = i * 4;
    const r = pixels[offset] / 255;
    const g = pixels[offset + 1] / 255;
    const b = pixels[offset + 2] / 255;
    tensorData[i] = (r - meanR) / stdR;
    tensorData[area + i] = (g - meanG) / stdG;
    tensorData[2 * area + i] = (b - meanB) / stdB;
  }

  return tensorData;
}

/**
 * Prédiction déterministe simulée (uniquement en mode démo Expo Go / avant export Colab)
 * afin de tester l'interface complète (résultat, probabilités, historique, fiches).
 */
function buildDemoPrediction(imageUri: string, meta: ModelMeta): PredictionResult {
  // Petite pause réaliste côté UI (le vrai temps est mesuré en mode ONNX)
  const seed = imageUri
    .split('')
    .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 997, 17);
  const classes = meta.class_names;
  const primaryIdx = seed % classes.length;
  const secondIdx = (primaryIdx + 2) % classes.length;
  const thirdIdx = (primaryIdx + 5) % classes.length;

  const p1 = 0.72 + ((seed % 21) / 100);
  const p2 = Number(((1 - p1) * 0.62).toFixed(3));
  const p3 = Number(Math.max(0.01, 1 - p1 - p2).toFixed(3));

  const top3: ClassPrediction[] = [
    { classId: classes[primaryIdx] as MangoClassId, confidence: Number(p1.toFixed(3)) },
    { classId: classes[secondIdx] as MangoClassId, confidence: p2 },
    { classId: classes[thirdIdx] as MangoClassId, confidence: p3 },
  ];

  const note = !getOrtModule()
    ? 'Mode aperçu Expo Go : le module natif onnxruntime-react-native requiert un Development Build ou APK EAS pour l’inférence hors-ligne.'
    : 'Mode aperçu : dépose mango_model.onnx et model_meta.json dans mobile/assets/model/, lance `npm run register-model`, puis recompile.';

  return {
    id: `${Date.now()}-${seed}`,
    imageUri,
    timestamp: new Date().toISOString(),
    topClass: top3[0].classId,
    confidence: top3[0].confidence,
    top3,
    engine: 'demo',
    inferenceMs: 0,
    note,
  };
}

export async function classifyLeafImage(imageUri: string): Promise<PredictionResult> {
  const status = await initClassifier();
  const meta = status.meta;
  const ort = getOrtModule();

  if (!ort || !cachedSession) {
    await new Promise((resolve) => setTimeout(resolve, 650));
    return buildDemoPrediction(imageUri, meta);
  }

  const start = Date.now();
  const inputData = await preprocessImageToNCHW(imageUri, meta);
  const inputName = cachedSession.inputNames[0] ?? meta.input_name ?? 'input';
  const outputName = cachedSession.outputNames[0] ?? meta.output_name ?? 'logits';

  const inputTensor = new ort.Tensor('float32', inputData, [1, 3, meta.input_size, meta.input_size]);
  const outputs = await cachedSession.run({ [inputName]: inputTensor });
  const rawLogits = outputs[outputName]?.data;

  if (!rawLogits || rawLogits.length !== meta.class_names.length) {
    throw new Error(
      `Sortie ONNX invalide : attendu ${meta.class_names.length} classes, reçu ${rawLogits?.length ?? 0}.`
    );
  }

  const probs = softmax(rawLogits);
  const ranked: ClassPrediction[] = probs
    .map((confidence, idx) => ({
      classId: meta.class_names[idx] as MangoClassId,
      confidence,
    }))
    .sort((a, b) => b.confidence - a.confidence);

  const inferenceMs = Date.now() - start;

  return {
    id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    imageUri,
    timestamp: new Date().toISOString(),
    topClass: ranked[0].classId,
    confidence: ranked[0].confidence,
    top3: ranked.slice(0, 3),
    engine: 'onnx-native',
    inferenceMs,
  };
}
