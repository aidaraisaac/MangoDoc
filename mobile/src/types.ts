export type MangoClassId =
  | 'Anthracnose'
  | 'Bacterial Canker'
  | 'Cutting Weevil'
  | 'Die Back'
  | 'Gall Midge'
  | 'Healthy'
  | 'Powdery Mildew'
  | 'Sooty Mould';

export type SeverityLevel = 'healthy' | 'low' | 'medium' | 'high';

export interface DiseaseInfo {
  id: MangoClassId;
  nameFr: string;
  scientificName: string;
  category: 'Saine' | 'Champignon' | 'Bactérie' | 'Insecte';
  severity: SeverityLevel;
  severityLabel: string;
  shortDescription: string;
  symptoms: string[];
  causes: string;
  treatments: string[];
  prevention: string[];
  icon: string;
}

export interface ClassPrediction {
  classId: MangoClassId;
  confidence: number; // 0..1
}

export type InferenceEngine = 'onnx-native' | 'demo';

export interface PredictionResult {
  id: string;
  imageUri: string;
  timestamp: string; // ISO string
  topClass: MangoClassId;
  confidence: number; // 0..1
  top3: ClassPrediction[];
  engine: InferenceEngine;
  inferenceMs: number;
  note?: string;
  isNotLeaf?: boolean;
  isUncertain?: boolean;
  qualityMessage?: string;
}

export interface ModelMeta {
  model_name: string;
  framework: string;
  opset: number;
  input_name: string;
  output_name: string;
  input_size: number;
  channels: number;
  layout: 'NCHW';
  mean: [number, number, number];
  std: [number, number, number];
  class_names: MangoClassId[];
  num_classes: number;
  metrics?: {
    test_accuracy?: number;
    test_macro_f1?: number;
    val_best_macro_f1?: number;
    train_samples?: number;
    val_samples?: number;
    test_samples?: number;
  };
  model_file?: string;
  model_size_mb?: number;
  exported_at?: string | null;
  ready?: boolean;
}

export interface EngineStatus {
  engine: InferenceEngine;
  isOnnxNativeAvailable: boolean;
  isModelBundled: boolean;
  isModelLoaded: boolean;
  statusLabel: string;
  detailMessage: string;
  meta: ModelMeta;
}
