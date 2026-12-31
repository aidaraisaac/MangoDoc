import React, { useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DISEASES } from '../data/diseases';
import { PredictionResult } from '../types';
import { COLORS, RADIUS, SHADOW } from '../theme';
import { EngineBadge, SeverityBadge, severityColors } from './StatusBadge';

interface Props {
  result: PredictionResult | null;
  onClose: () => void;
  onScanAgain: () => void;
}

export function ResultSheet({ result, onClose, onScanAgain }: Props) {
  const insets = useSafeAreaInsets();
  const [showRawAnyway, setShowRawAnyway] = useState(false);

  useEffect(() => {
    setShowRawAnyway(false);
  }, [result?.id]);

  if (!result) return null;

  const disease = DISEASES[result.topClass];
  const palette = severityColors(disease.severity);
  const pct = Math.round(result.confidence * 100);
  const isFlaggedNonLeaf = Boolean(result.isNotLeaf && result.engine === 'onnx-native');
  const isUncertain = Boolean(result.isUncertain && result.engine === 'onnx-native' && !isFlaggedNonLeaf);
  const hideDiseaseCard = isFlaggedNonLeaf && !showRawAnyway;

  return (
    <Modal visible={Boolean(result)} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={[styles.container, { paddingTop: Math.max(insets.top, 12) }]}>
        <View style={styles.topBar}>
          <Pressable onPress={onClose} style={styles.iconBtn} hitSlop={10}>
            <Ionicons name="close" size={22} color={COLORS.text} />
          </Pressable>
          <Text style={styles.topTitle}>Résultat du diagnostic</Text>
          <EngineBadge engine={result.engine} compact />
        </View>

        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: Math.max(insets.bottom, 24) + 12 }]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.photoCard}>
            <Image source={{ uri: result.imageUri }} style={styles.photo} resizeMode="cover" />
            <View style={styles.photoMeta}>
              <Text style={styles.photoMetaText}>
                {result.engine === 'onnx-native'
                  ? `Inférence locale : ${result.inferenceMs} ms`
                  : 'Simulation UI (modèle ONNX non chargé)'}
              </Text>
            </View>
          </View>

          {result.engine === 'demo' && (
            <View style={styles.demoBanner}>
              <Ionicons name="information-circle-outline" size={20} color="#92400E" />
              <Text style={styles.demoBannerText}>
                {result.note ??
                  'Mode démo : le modèle ONNX local n’est pas actif dans cette build.'}
              </Text>
            </View>
          )}

          {isFlaggedNonLeaf && (
            <View style={styles.notLeafCard}>
              <View style={styles.notLeafIcon}>
                <Ionicons name="scan-outline" size={32} color={COLORS.high} />
              </View>
              <Text style={styles.notLeafTitle}>Feuille non détectée</Text>
              <Text style={styles.notLeafText}>
                {result.qualityMessage ??
                  'Cette photo ne semble pas montrer une feuille de manguier. Place une seule feuille nette et bien éclairée dans le cadre.'}
              </Text>
              <Pressable
                style={styles.toggleRawBtn}
                onPress={() => setShowRawAnyway((v) => !v)}
              >
                <Text style={styles.toggleRawText}>
                  {showRawAnyway
                    ? 'Masquer le diagnostic brut'
                    : 'Voir quand même la prédiction brute'}
                </Text>
              </Pressable>
            </View>
          )}

          {isUncertain && (
            <View style={styles.warnBanner}>
              <Ionicons name="alert-circle-outline" size={20} color={COLORS.medium} />
              <Text style={styles.warnBannerText}>
                {result.qualityMessage ??
                  `Confiance modérée (${pct} %). Reprends une photo bien éclairée, nette et centrée sur une seule feuille.`}
              </Text>
            </View>
          )}

          {!hideDiseaseCard && (
            <>
              <View style={styles.mainCard}>
                <View style={styles.rowBetween}>
                  <SeverityBadge level={disease.severity} label={disease.severityLabel} />
                  <Text style={[styles.pctText, { color: palette.fg }]}>{pct} %</Text>
                </View>
                <Text style={styles.diseaseName}>{disease.nameFr}</Text>
                <Text style={styles.scientific}>{disease.scientificName} · {disease.category}</Text>
                <Text style={styles.description}>{disease.shortDescription}</Text>

                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${Math.max(pct, 3)}%`, backgroundColor: palette.fg }]} />
                </View>
              </View>

              <View style={styles.card}>
                <Text style={styles.cardTitle}>Top 3 des probabilités</Text>
                {result.top3.map((pred, idx) => {
                  const info = DISEASES[pred.classId];
                  const p = Math.round(pred.confidence * 100);
                  const color = idx === 0 ? palette.fg : COLORS.textSubtle;
                  return (
                    <View key={pred.classId} style={styles.probRow}>
                      <View style={styles.rowBetween}>
                        <Text style={[styles.probLabel, idx === 0 && styles.probLabelTop]}>
                          {info.nameFr}
                        </Text>
                        <Text style={[styles.probPct, idx === 0 && styles.probLabelTop]}>{p} %</Text>
                      </View>
                      <View style={styles.miniTrack}>
                        <View style={[styles.miniFill, { width: `${Math.max(p, 2)}%`, backgroundColor: color }]} />
                      </View>
                    </View>
                  );
                })}
              </View>

              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="medkit-outline" size={18} color={palette.fg} />
                  <Text style={styles.cardTitle}>Que faire ?</Text>
                </View>
                {disease.treatments.map((step, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <View style={[styles.stepNum, { backgroundColor: palette.bg }]}>
                      <Text style={[styles.stepNumText, { color: palette.fg }]}>{i + 1}</Text>
                    </View>
                    <Text style={styles.bodyText}>{step}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="shield-checkmark-outline" size={18} color={COLORS.healthy} />
                  <Text style={styles.cardTitle}>Prévention</Text>
                </View>
                {disease.prevention.map((tip, i) => (
                  <View key={i} style={styles.bulletRow}>
                    <Ionicons name="checkmark" size={16} color={COLORS.healthy} style={{ marginTop: 2 }} />
                    <Text style={styles.bodyText}>{tip}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <Pressable style={styles.primaryBtn} onPress={onScanAgain}>
            <Ionicons name="camera" size={20} color={COLORS.white} />
            <Text style={styles.primaryBtnText}>Scanner une autre feuille</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  scroll: {
    padding: 16,
    gap: 14,
  },
  photoCard: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.black,
    ...SHADOW.card,
  },
  photo: {
    width: '100%',
    height: 230,
  },
  photoMeta: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(10,15,12,0.68)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  photoMetaText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '600',
  },
  demoBanner: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.accentLight,
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  demoBannerText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#78350F',
  },
  notLeafCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 22,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    ...SHADOW.card,
  },
  notLeafIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.highBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notLeafTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
  },
  notLeafText: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  toggleRawBtn: {
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceAlt,
  },
  toggleRawText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  warnBanner: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.mediumBg,
    borderRadius: RADIUS.md,
    padding: 12,
    borderWidth: 1,
    borderColor: '#FCD34D',
  },
  warnBannerText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
    color: '#92400E',
  },
  mainCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 18,
    gap: 8,
    ...SHADOW.card,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pctText: {
    fontSize: 22,
    fontWeight: '800',
  },
  diseaseName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 2,
  },
  scientific: {
    fontSize: 13,
    fontStyle: 'italic',
    color: COLORS.textMuted,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  barTrack: {
    height: 9,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 6,
  },
  barFill: {
    height: '100%',
    borderRadius: 5,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: 16,
    gap: 12,
    ...SHADOW.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  probRow: {
    gap: 5,
  },
  probLabel: {
    fontSize: 13.5,
    color: COLORS.textMuted,
  },
  probLabelTop: {
    fontWeight: '700',
    color: COLORS.text,
  },
  probPct: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  miniTrack: {
    height: 6,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: 3,
    overflow: 'hidden',
  },
  miniFill: {
    height: '100%',
    borderRadius: 3,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  stepNumText: {
    fontSize: 12,
    fontWeight: '800',
  },
  bodyText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textMuted,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
