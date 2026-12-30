import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from './src/theme';
import { EngineStatus, PredictionResult } from './src/types';
import { getEngineStatus, initClassifier } from './src/services/classifier';
import { clearHistory, deleteHistoryItem, loadHistory, saveScanToHistory } from './src/services/history';
import { ScanScreen } from './src/screens/ScanScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import { GuideScreen } from './src/screens/GuideScreen';
import { ResultSheet } from './src/components/ResultSheet';

type TabKey = 'scan' | 'history' | 'guide';

function MainApp() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>('scan');
  const [engineStatus, setEngineStatus] = useState<EngineStatus>(getEngineStatus());
  const [history, setHistory] = useState<PredictionResult[]>([]);
  const [activeResult, setActiveResult] = useState<PredictionResult | null>(null);

  useEffect(() => {
    initClassifier().then(setEngineStatus).catch(() => {});
    loadHistory().then(setHistory).catch(() => {});
  }, []);

  const handleNewResult = async (result: PredictionResult) => {
    setActiveResult(result);
    const updated = await saveScanToHistory(result);
    setHistory(updated);
  };

  const handleDelete = async (id: string) => {
    const updated = await deleteHistoryItem(id);
    setHistory(updated);
  };

  const handleClearAll = async () => {
    await clearHistory();
    setHistory([]);
  };

  return (
    <View style={styles.root}>
      <StatusBar style={tab === 'scan' ? 'light' : 'dark'} />

      <View style={styles.content}>
        {tab === 'scan' && (
          <ScanScreen
            engineStatus={engineStatus}
            onResult={handleNewResult}
            onOpenGuide={() => setTab('guide')}
          />
        )}
        {tab === 'history' && (
          <HistoryScreen
            items={history}
            onSelect={setActiveResult}
            onDelete={handleDelete}
            onClearAll={handleClearAll}
            onGoScan={() => setTab('scan')}
          />
        )}
        {tab === 'guide' && <GuideScreen engineStatus={engineStatus} />}
      </View>

      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <TabButton
          label="Scanner"
          icon={tab === 'scan' ? 'scan' : 'scan-outline'}
          active={tab === 'scan'}
          onPress={() => setTab('scan')}
        />
        <TabButton
          label="Historique"
          icon={tab === 'history' ? 'time' : 'time-outline'}
          active={tab === 'history'}
          badge={history.length > 0 ? history.length : undefined}
          onPress={() => setTab('history')}
        />
        <TabButton
          label="Guide IA"
          icon={tab === 'guide' ? 'leaf' : 'leaf-outline'}
          active={tab === 'guide'}
          onPress={() => setTab('guide')}
        />
      </View>

      <ResultSheet
        result={activeResult}
        onClose={() => setActiveResult(null)}
        onScanAgain={() => {
          setActiveResult(null);
          setTab('scan');
        }}
      />
    </View>
  );
}

function TabButton({
  label,
  icon,
  active,
  badge,
  onPress,
}: {
  label: string;
  icon: string;
  active: boolean;
  badge?: number;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.tabBtn} onPress={onPress}>
      <View style={[styles.tabIconWrap, active && styles.tabIconWrapActive]}>
        <Ionicons name={icon as any} size={22} color={active ? COLORS.primary : COLORS.textSubtle} />
        {badge !== undefined && (
          <View style={styles.tabBadge}>
            <Text style={styles.tabBadgeText}>{badge > 99 ? '99+' : badge}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{label}</Text>
    </Pressable>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabIconWrap: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 16,
    position: 'relative',
  },
  tabIconWrapActive: {
    backgroundColor: COLORS.primaryLight,
  },
  tabLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textSubtle,
  },
  tabLabelActive: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  tabBadge: {
    position: 'absolute',
    top: -1,
    right: 6,
    backgroundColor: COLORS.accent,
    borderRadius: 9,
    minWidth: 17,
    height: 17,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
});
