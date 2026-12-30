import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DISEASE_LIST } from '../data/diseases';
import { DiseaseInfo, EngineStatus } from '../types';
import { COLORS, RADIUS, SHADOW } from '../theme';
import { EngineBadge, SeverityBadge, severityColors } from '../components/StatusBadge';
import { DiseaseDetailModal } from '../components/DiseaseDetailModal';

interface Props {
  engineStatus: EngineStatus;
}

export function GuideScreen({ engineStatus }: Props) {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<DiseaseInfo | null>(null);
  const meta = engineStatus.meta;
  const accuracy = meta.metrics?.test_accuracy;
  const macroF1 = meta.metrics?.test_macro_f1;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Guide & Modèle IA</Text>
          <Text style={styles.subtitle}>
            Les 8 classes du dataset MangoLeafBD expliquées en français
          </Text>
        </View>

        <View style={styles.modelCard}>
          <View style={styles.rowBetween}>
            <View style={styles.modelTitleRow}>
              <Ionicons name="hardware-chip-outline" size={20} color={COLORS.primary} />
              <Text style={styles.modelTitle}>Moteur d’inférence</Text>
            </View>
            <EngineBadge engine={engineStatus.engine} compact />
          </View>

          <Text style={styles.modelStatus}>{engineStatus.statusLabel}</Text>
          <Text style={styles.modelDetail}>{engineStatus.detailMessage}</Text>

          <View style={styles.metaGrid}>
            <MetaItem label="Architecture" value={meta.model_name} />
            <MetaItem label="Entrée" value={`${meta.input_size}×${meta.input_size} RGB`} />
            <MetaItem label="Classes" value={String(meta.num_classes)} />
            <MetaItem
              label="Test Acc."
              value={accuracy != null ? `${(accuracy * 100).toFixed(1)} %` : 'À entraîner'}
            />
            {macroF1 != null && (
              <MetaItem label="Macro-F1" value={`${(macroF1 * 100).toFixed(1)} %`} />
            )}
            {meta.model_size_mb != null && (
              <MetaItem label="Taille" value={`${meta.model_size_mb} Mo`} />
            )}
          </View>
        </View>

        <Text style={styles.sectionHeading}>Maladies & états reconnus</Text>

        <View style={styles.grid}>
          {DISEASE_LIST.map((disease) => {
            const palette = severityColors(disease.severity);
            return (
              <Pressable
                key={disease.id}
                style={styles.card}
                onPress={() => setSelected(disease)}
              >
                <View style={styles.cardRow}>
                  <View style={[styles.iconBox, { backgroundColor: palette.bg }]}>
                    <Ionicons name={disease.icon as any} size={22} color={palette.fg} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>{disease.nameFr}</Text>
                    <Text style={styles.cardCat}>
                      {disease.category} · {disease.scientificName}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={COLORS.textSubtle} />
                </View>
                <Text style={styles.cardDesc} numberOfLines={2}>
                  {disease.shortDescription}
                </Text>
                <View style={styles.cardFooter}>
                  <SeverityBadge level={disease.severity} label={disease.severityLabel} />
                  <Text style={styles.classId}>{disease.id}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <DiseaseDetailModal disease={selected} onClose={() => setSelected(null)} />
    </View>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaItem}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, paddingBottom: 32, gap: 16 },
  header: { gap: 4 },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  subtitle: { fontSize: 13.5, color: COLORS.textMuted },
  modelCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOW.card,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  modelTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  modelTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  modelStatus: { fontSize: 14.5, fontWeight: '700', color: COLORS.primary },
  modelDetail: { fontSize: 13, lineHeight: 19, color: COLORS.textMuted },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  metaItem: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    minWidth: '30%',
    flexGrow: 1,
  },
  metaLabel: { fontSize: 11, color: COLORS.textSubtle, fontWeight: '600' },
  metaValue: { fontSize: 13, color: COLORS.text, fontWeight: '700', marginTop: 1 },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 4,
  },
  grid: { gap: 12 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 14,
    gap: 10,
    ...SHADOW.card,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  cardCat: { fontSize: 12, color: COLORS.textMuted, fontStyle: 'italic', marginTop: 1 },
  cardDesc: { fontSize: 13.5, lineHeight: 19, color: COLORS.textMuted },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  classId: { fontSize: 11, color: COLORS.textSubtle, fontWeight: '600' },
});
