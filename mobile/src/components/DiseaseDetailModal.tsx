import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DiseaseInfo } from '../types';
import { COLORS, RADIUS, SHADOW } from '../theme';
import { SeverityBadge, severityColors } from './StatusBadge';

interface Props {
  disease: DiseaseInfo | null;
  onClose: () => void;
}

export function DiseaseDetailModal({ disease, onClose }: Props) {
  const insets = useSafeAreaInsets();
  if (!disease) return null;
  const palette = severityColors(disease.severity);

  return (
    <Modal visible={Boolean(disease)} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { paddingTop: Math.max(insets.top, 16) }]}>
        <View style={styles.header}>
          <View style={styles.handle} />
          <View style={styles.headerRow}>
            <View style={[styles.iconWrap, { backgroundColor: palette.bg }]}>
              <Ionicons name={disease.icon as any} size={24} color={palette.fg} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{disease.nameFr}</Text>
              <Text style={styles.scientific}>{disease.scientificName}</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={10}>
              <Ionicons name="close" size={22} color={COLORS.text} />
            </Pressable>
          </View>
          <View style={styles.tagRow}>
            <SeverityBadge level={disease.severity} label={disease.severityLabel} />
            <View style={styles.categoryPill}>
              <Text style={styles.categoryText}>{disease.category}</Text>
            </View>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: Math.max(insets.bottom, 24) }]}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.description}>{disease.shortDescription}</Text>

          <Section title="Symptômes visibles" icon="eye-outline" items={disease.symptoms} color={COLORS.primary} />
          <View style={styles.card}>
            <View style={styles.sectionHeader}>
              <Ionicons name="water-outline" size={18} color={COLORS.accent} />
              <Text style={styles.sectionTitle}>Cause principale</Text>
            </View>
            <Text style={styles.bodyText}>{disease.causes}</Text>
          </View>
          <Section title="Conduite à tenir" icon="medkit-outline" items={disease.treatments} color={palette.fg} />
          <Section title="Prévention" icon="shield-checkmark-outline" items={disease.prevention} color={COLORS.healthy} />

          <Text style={styles.disclaimer}>
            Conseil indicatif : en cas de doute ou d’attaque étendue sur le verger, confirmez le diagnostic avec un technicien agricole local avant tout traitement chimique.
          </Text>
        </ScrollView>
      </View>
    </Modal>
  );
}

function Section({
  title,
  icon,
  items,
  color,
}: {
  title: string;
  icon: string;
  items: string[];
  color: string;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.sectionHeader}>
        <Ionicons name={icon as any} size={18} color={color} />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {items.map((item, idx) => (
        <View key={idx} style={styles.bulletRow}>
          <View style={[styles.bulletDot, { backgroundColor: color }]} />
          <Text style={styles.bodyText}>{item}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  scientific: {
    fontSize: 13,
    fontStyle: 'italic',
    color: COLORS.textMuted,
    marginTop: 1,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  categoryPill: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  scroll: {
    padding: 20,
    gap: 14,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.text,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 16,
    gap: 10,
    ...SHADOW.card,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },
  bodyText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.textMuted,
  },
  disclaimer: {
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSubtle,
    textAlign: 'center',
    paddingHorizontal: 8,
    marginTop: 4,
  },
});
