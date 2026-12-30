import AsyncStorage from '@react-native-async-storage/async-storage';
import { PredictionResult } from '../types';

const HISTORY_KEY = '@mango_doc_history_v1';
const MAX_HISTORY_ITEMS = 60;

export async function loadHistory(): Promise<PredictionResult[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PredictionResult[]) : [];
  } catch {
    return [];
  }
}

export async function saveScanToHistory(item: PredictionResult): Promise<PredictionResult[]> {
  const current = await loadHistory();
  const next = [item, ...current.filter((x) => x.id !== item.id)].slice(0, MAX_HISTORY_ITEMS);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return next;
}

export async function deleteHistoryItem(id: string): Promise<PredictionResult[]> {
  const current = await loadHistory();
  const next = current.filter((x) => x.id !== id);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  return next;
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.removeItem(HISTORY_KEY);
}
