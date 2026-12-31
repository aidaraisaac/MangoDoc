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
    create: (pathOrBuffer: string | Uint8Array) => Promise<OrtSession>;
  };
  Tensor: new (type: string, data: Float32Array, dims: number[]) => unknown;
}

interface OrtSession {
  inputNames: string[];
  outputNames: string[];
  run: (feeds: Record<string, unknown>) => Promise<Record<string, { data: Float32Array | number[] }>>;
}

interface ImageQualityStats {
  lumaStd: number;
  foliageRatio: number;
  greenDomRatio: number;
  leafRatio: number;
}

let cachedOrt: OrtModule | null | undefined;
let cachedSession: OrtSession | null = null;
let loadError: string | null = null;
let ortRequireError: string | null = null;

function hasNativeOnnxRuntime(): boolean {
  const g = globalThis as { OrtApi?: unknown };
  if (typeof g.OrtApi !== 'undefined') return true;
  const nativeMod = NativeModules?.Onnxruntime as { install?: unknown } | null | undefined;
  return Boolean(nativeMod && typeof nativeMod.install === 'function');
}

function getOrtModule(): OrtModule | null {
  if (cachedOrt !== undefined) return cachedOrt;
  // Important : ne JAMAIS faire require('onnxruntime-react-native') si le module natif est absent
  // (ex. dans Expo Go), car lib/binding.ts appelle NativeModules.Onnxruntime.install() dès l'import.
  if (!hasNativeOnnxRuntime()) {
    ortRequireError = 'Module natif Onnxruntime non enregistré dans ce binaire.';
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
      ortRequireError = null;
      return cachedOrt;
    }
    ortRequireError = 'onnxruntime-react-native importé mais API InferenceSession/Tensor absente.';
    cachedOrt = null;
  } catch (err) {
    ortRequireError = err instanceof Error ? err.message : String(err);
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
          ? `Erreur chargement modèle : ${loadError}`
          : 'Modèle ONNX prêt à être chargé',
      detailMessage: isModelLoaded
        ? 'Le modèle MobileNetV3-Small s’exécute localement sur votre téléphone via ONNX Runtime, sans aucune connexion Internet.'
        : loadError
          ? `Le module natif ONNX est présent mais la session n’a pas pu démarrer : ${loadError}`
          : 'Chargement de la session ONNX locale en cours…',
      meta,
    };
  }

  if (!isOnnxNativeAvailable && isModelBundled) {
    return {
      engine: 'demo',
      isOnnxNativeAvailable,
      isModelBundled,
      isModelLoaded: false,
      statusLabel: 'Moteur ONNX indisponible — mode démo',
      detailMessage:
        ortRequireError ??
        'Le module natif onnxruntime-react-native est absent de ce binaire (normal dans Expo Go ; sinon recompile l’APK avec la dernière config).',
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

    // 1. Chemin fichier direct (rapide et léger en RAM)
    const modelPath = rawUri.startsWith('file://') ? rawUri.replace('file://', '') : rawUri;
    try {
      cachedSession = await ort.InferenceSession.create(modelPath);
    } catch (pathErr) {
      // 2. Fallback binaire Uint8Array si le chemin fichier Android n'est pas directement lisible en C++
      try {
        const file = new File(rawUri);
        const bytes = await file.bytes();
        cachedSession = await ort.InferenceSession.create(bytes);
      } catch (bufErr) {
        const pMsg = pathErr instanceof Error ? pathErr.message : String(pathErr);
        const bMsg = bufErr instanceof Error ? bufErr.message : String(bufErr);
        throw new Error(`Chemin (${pMsg}) et buffer (${bMsg}) ont échoué.`);
      }
    }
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

function normalizedEntropy(probs: number[]): number {
  const n = probs.length;
  if (n <= 1) return 0;
  let h = 0;
  for (let i = 0; i < n; i++) {
    if (probs[i] > 1e-12) {
      h -= probs[i] * Math.log(probs[i]);
    }
  }
  return h / Math.log(n);
}

/**
 * Redimensionne l'image à `inputSize x inputSize`, décode le JPEG en RGBA,
 * calcule des statistiques visuelles légères (détection photo vide / non-feuille),
 * puis convertit vers un Float32Array NCHW [1, 3, H, W] normalisé ImageNet.
 */
async function preprocessImageToNCHW(
  imageUri: string,
  meta: ModelMeta
): Promise<{ tensorData: Float32Array; stats: ImageQualityStats }> {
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

  let lumaSum = 0;
  let lumaSqSum = 0;
  let foliageCount = 0;
  let greenDomCount = 0;
  let leafCount = 0;

  for (let i = 0; i < area; i++) {
    const offset = i * 4;
    const r = pixels[offset] / 255;
    const g = pixels[offset + 1] / 255;
    const b = pixels[offset + 2] / 255;

    tensorData[i] = (r - meanR) / stdR;
    tensorData[area + i] = (g - meanG) / stdG;
    tensorData[2 * area + i] = (b - meanB) / stdB;

    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    lumaSum += luma;
    lumaSqSum += luma * luma;

    const cmax = Math.max(r, g, b);
    const cmin = Math.min(r, g, b);
    const delta = cmax - cmin;

    let isFoliage = false;
    if (delta > 1e-6 && cmax >= 0.08 && cmax <= 0.95) {
      const sat = delta / cmax;
      if (sat >= 0.14) {
        let hue = 0;
        if (cmax === r) {
          hue = (60 * ((g - b) / delta)) % 360;
          if (hue < 0) hue += 360;
        } else if (cmax === g) {
          hue = 60 * ((b - r) / delta + 2);
        } else {
          hue = 60 * ((r - g) / delta + 4);
        }
        if (hue >= 22 && hue <= 165) {
          isFoliage = true;
        }
      }
    }

    const isGreenDom = g >= r * 0.92 && g >= b * 1.05 && cmax >= 0.06 && cmax <= 0.92;
    if (isFoliage) foliageCount++;
    if (isGreenDom) greenDomCount++;
    if (isFoliage || isGreenDom) leafCount++;
  }

  const lumaMean = lumaSum / area;
  const variance = Math.max(0, lumaSqSum / area - lumaMean * lumaMean);
  const stats: ImageQualityStats = {
    lumaStd: Math.sqrt(variance),
    foliageRatio: foliageCount / area,
    greenDomRatio: greenDomCount / area,
    leafRatio: leafCount / area,
  };

  return { tensorData, stats };
}

function evaluateLeafQuality(
  stats: ImageQualityStats,
  topClass: MangoClassId,
  probs?: number[]
): { isNotLeaf: boolean; isUncertain: boolean; qualityMessage?: string } {
  // 1. Image quasiment unie / noire / blanche / objectif couvert
  if (stats.lumaStd < 0.045) {
    return {
      isNotLeaf: true,
      isUncertain: true,
      qualityMessage:
        'Image vide, trop sombre ou trop uniforme. Place une feuille de manguier bien éclairée dans le cadre.',
    };
  }

  // 2. Très peu de teintes végétales alors que la classe prédite est foliaire verte/sombre
  // (On épargne Die Back et Cutting Weevil dont les feuilles sèches peuvent être brunes.)
  const isDryBrownClass = topClass === 'Die Back' || topClass === 'Cutting Weevil';
  if (!isDryBrownClass && stats.leafRatio < 0.04 && stats.foliageRatio < 0.03) {
    return {
      isNotLeaf: true,
      isUncertain: true,
      qualityMessage:
        'Aucune feuille de manguier détectée dans la photo. Centre une seule feuille sur un fond simple et réessaie.',
    };
  }

  // 3. Incertitude du modèle (confiance faible, entropie élevée ou faible écart top1/top2)
  if (probs && probs.length >= 2) {
    const sorted = [...probs].sort((a, b) => b - a);
    const p1 = sorted[0];
    const p2 = sorted[1];
    const ent = normalizedEntropy(probs);

    if (p1 < 0.65 || ent > 0.45 || p1 - p2 < 0.2) {
      return {
        isNotLeaf: false,
        isUncertain: true,
        qualityMessage:
          `Confiance insuffisante (${Math.round(p1 * 100)} %). Assure-toi de photographier une seule feuille de manguier nette et bien éclairée.`,
      };
    }
  }

  return { isNotLeaf: false, isUncertain: false };
}

/**
 * Prédiction simulée uniquement si le module natif ONNX n'est pas disponible
 * (ex. Expo Go) ou si la session n'a pas pu être initialisée.
 */
function buildDemoPrediction(imageUri: string, meta: ModelMeta): PredictionResult {
  const seed = imageUri
    .split('')
    .reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % 997, 17);
  const classes = meta.class_names;
  const primaryIdx = seed % classes.length;
  const secondIdx = (primaryIdx + 2) % classes.length;
  const thirdIdx = (primaryIdx + 5) % classes.length;

  const p1 = 0.72 + (seed % 21) / 100;
  const p2 = Number(((1 - p1) * 0.62).toFixed(3));
  const p3 = Number(Math.max(0.01, 1 - p1 - p2).toFixed(3));

  const top3: ClassPrediction[] = [
    { classId: classes[primaryIdx] as MangoClassId, confidence: Number(p1.toFixed(3)) },
    { classId: classes[secondIdx] as MangoClassId, confidence: p2 },
    { classId: classes[thirdIdx] as MangoClassId, confidence: p3 },
  ];

  const reason = !getOrtModule()
    ? `Mode démo : ${ortRequireError ?? 'onnxruntime-react-native indisponible dans ce binaire.'}`
    : `Mode démo : échec du chargement de mango_model.onnx (${loadError ?? 'erreur inconnue'}).`;

  return {
    id: `${Date.now()}-${seed}`,
    imageUri,
    timestamp: new Date().toISOString(),
    topClass: top3[0].classId,
    confidence: top3[0].confidence,
    top3,
    engine: 'demo',
    inferenceMs: 0,
    note: reason,
  };
}

export async function classifyLeafImage(imageUri: string): Promise<PredictionResult> {
  const status = await initClassifier();
  const meta = status.meta;
  const ort = getOrtModule();

  if (!ort || !cachedSession) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    return buildDemoPrediction(imageUri, meta);
  }

  const start = Date.now();
  const { tensorData, stats } = await preprocessImageToNCHW(imageUri, meta);
  const inputName = cachedSession.inputNames[0] ?? meta.input_name ?? 'input';
  const outputName = cachedSession.outputNames[0] ?? meta.output_name ?? 'logits';

  const inputTensor = new ort.Tensor('float32', tensorData, [
    1,
    3,
    meta.input_size,
    meta.input_size,
  ]);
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

  const quality = evaluateLeafQuality(stats, ranked[0].classId, probs);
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
    isNotLeaf: quality.isNotLeaf,
    isUncertain: quality.isUncertain,
    qualityMessage: quality.qualityMessage,
  };
}
