import React from 'react';
import {
  Alert,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DISEASES } from '../data/diseases';
import { PredictionResult } from '../types';
import { COLORS, RADIUS, SHADOW } from '../theme';
import { EngineBadge, SeverityBadge } from '../components/StatusBadge';

interface Props {
  items: PredictionResult[];
  onSelect: (item: PredictionResult) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onGoScan: () => void;
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function HistoryScreen({ items, onSelect, onDelete, onClearAll, onGoScan }: Props) {
  const insets = useSafeAreaInsets();
  const healthyCount = items.filter((i) => !i.isNotLeaf && i.topClass === 'Healthy').length;
  const diseaseCount = items.filter((i) => !i.isNotLeaf && i.topClass !== 'Healthy').length;

  const confirmClear = () => {
    Alert.alert(
      'Vider l’historique',
      'Supprimer définitivement toutes les analyses enregistrées sur cet appareil ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Tout effacer', style: 'destructive', onPress: onClearAll },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Historique</Text>
          <Text style={styles.subtitle}>
            {items.length} {items.length > 1 ? 'analyses enregistrées' : 'analyse enregistrée'}
          </Text>
        </View>
        {items.length > 0 && (
          <Pressable onPress={confirmClear} style={styles.clearBtn} hitSlop={8}>
            <Ionicons name="trash-outline" size={18} color={COLORS.high} />
            <Text style={styles.clearText}>Vider</Text>
          </Pressable>
        )}
      </View>

      {items.length > 0 && (
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{items.length}</Text>
            <Text style={styles.statLabel}>Scans</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: COLORS.healthy }]}>{healthyCount}</Text>
            <Text style={styles.statLabel}>Saines</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: COLORS.high }]}>{diseaseCount}</Text>
            <Text style={styles.statLabel}>Alertes</Text>
          </View>
        </View>
      )}

      {items.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Ionicons name="leaf-outline" size={40} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>Aucune analyse pour l’instant</Text>
          <Text style={styles.emptyText}>
            Prends une photo d’une feuille de manguier pour sauvegarder automatiquement tes diagnostics ici, même hors-ligne.
          </Text>
          <Pressable style={styles.emptyBtn} onPress={onGoScan}>
            <Ionicons name="camera-outline" size={18} color={COLORS.white} />
            <Text style={styles.emptyBtnText}>Analyser une feuille</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const disease = DISEASES[item.topClass];
            const pct = Math.round(item.confidence * 100);
            return (
              <Pressable style={styles.card} onPress={() => onSelect(item)}>
                <Image source={{ uri: item.imageUri }} style={styles.thumb} />
                <View style={styles.cardBody}>
                  <View style={styles.rowBetween}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.isNotLeaf ? 'Feuille non détectée' : disease.nameFr}
                    </Text>
                    <Text style={styles.cardPct}>{item.isNotLeaf ? '—' : `${pct} %`}</Text>
                  </View>
                  <Text style={styles.cardDate}>{formatDate(item.timestamp)}</Text>
                  <View style={styles.tagRow}>
                    {item.isNotLeaf ? (
                      <SeverityBadge level="high" label="Non reconnue" />
                    ) : (
                      <SeverityBadge level={disease.severity} label={disease.severityLabel} />
                    )}
                    <EngineBadge engine={item.engine} compact />
                  </View>
                </View>
                <Pressable
                  onPress={() => onDelete(item.id)}
                  style={styles.deleteBtn}
                  hitSlop={10}
                >
                  <Ionicons name="close-circle-outline" size={20} color={COLORS.textSubtle} />
                </Pressable>
              </Pressable>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.highBg,
  },
  clearText: {
    color: COLORS.high,
    fontSize: 13,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
    ...SHADOW.card,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 10,
    gap: 12,
    ...SHADOW.card,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceAlt,
  },
  cardBody: {
    flex: 1,
    gap: 5,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.text,
  },
  cardPct: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
  cardDate: {
    fontSize: 12,
    color: COLORS.textSubtle,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 4,
    alignSelf: 'flex-start',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
    gap: 12,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: RADIUS.pill,
    marginTop: 6,
  },
  emptyBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14.5,
  },
});
