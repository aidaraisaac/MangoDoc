import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SHADOW } from '../theme';
import { EngineStatus, PredictionResult } from '../types';
import { classifyLeafImage } from '../services/classifier';
import { EngineBadge } from '../components/StatusBadge';

interface Props {
  engineStatus: EngineStatus;
  onResult: (result: PredictionResult) => void;
  onOpenGuide: () => void;
}

export function ScanScreen({ engineStatus, onResult, onOpenGuide }: Props) {
  const insets = useSafeAreaInsets();
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [analyzing, setAnalyzing] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  const runAnalysis = async (uri: string) => {
    setPreviewUri(uri);
    setAnalyzing(true);
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      const result = await classifyLeafImage(uri);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onResult(result);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur inconnue pendant l’analyse.';
      Alert.alert('Analyse impossible', msg);
    } finally {
      setAnalyzing(false);
      setPreviewUri(null);
    }
  };

  const handleCapture = async () => {
    if (!cameraRef.current || analyzing) return;
    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.85,
        skipProcessing: false,
      });
      if (photo?.uri) {
        await runAnalysis(photo.uri);
      }
    } catch {
      Alert.alert('Caméra', 'Impossible de prendre la photo. Réessaie ou importe depuis la galerie.');
    }
  };

  const handlePickImage = async () => {
    if (analyzing) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        'Accès aux photos requis',
        'Autorise l’accès à la galerie pour analyser une photo de feuille existante.'
      );
      return;
    }

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.9,
    });

    if (!picked.canceled && picked.assets[0]?.uri) {
      await runAnalysis(picked.assets[0].uri);
    }
  };

  return (
    <View style={styles.container}>
      {!permission?.granted ? (
        <View style={[styles.permissionContainer, { paddingTop: insets.top + 24 }]}>
          <View style={styles.logoMark}>
            <Ionicons name="leaf" size={44} color={COLORS.white} />
          </View>
          <Text style={styles.permTitle}>MangoDoc</Text>
          <Text style={styles.permSubtitle}>
            Prends une photo d’une feuille de manguier pour identifier instantanément sa maladie — 100 % hors-ligne.
          </Text>

          <View style={styles.tipsCard}>
            <TipRow icon="sunny-outline" text="Lumière naturelle sans ombre forte" />
            <TipRow icon="scan-outline" text="Une seule feuille bien centrée dans le cadre" />
            <TipRow icon="hardware-chip-outline" text="Analyse locale sans connexion Internet" />
          </View>

          <Pressable style={styles.permBtn} onPress={requestPermission}>
            <Ionicons name="camera" size={20} color={COLORS.white} />
            <Text style={styles.permBtnText}>Activer la caméra</Text>
          </Pressable>

          <Pressable style={styles.secondaryBtn} onPress={handlePickImage}>
            <Ionicons name="images-outline" size={18} color={COLORS.primary} />
            <Text style={styles.secondaryBtnText}>Choisir dans la galerie</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.cameraWrap}>
          <CameraView
            ref={cameraRef}
            style={StyleSheet.absoluteFill}
            facing={facing}
            enableTorch={torch && facing === 'back'}
          />

          {/* Top overlay */}
          <View style={[styles.topOverlay, { paddingTop: insets.top + 10 }]}>
            <View style={styles.brandPill}>
              <Ionicons name="leaf" size={16} color={COLORS.accent} />
              <Text style={styles.brandText}>MangoDoc</Text>
            </View>

            <Pressable onPress={onOpenGuide}>
              <EngineBadge engine={engineStatus.engine} />
            </Pressable>
          </View>

          {/* Framing Guide */}
          <View style={styles.frameArea} pointerEvents="none">
            <View style={styles.frameBox}>
              <View style={[styles.corner, styles.tl]} />
              <View style={[styles.corner, styles.tr]} />
              <View style={[styles.corner, styles.bl]} />
              <View style={[styles.corner, styles.br]} />
            </View>
            <View style={styles.hintPill}>
              <Text style={styles.hintText}>Place une feuille de manguier dans le cadre</Text>
            </View>
          </View>

          {/* Bottom Controls */}
          <View style={[styles.bottomOverlay, { paddingBottom: Math.max(insets.bottom, 16) + 12 }]}>
            <Pressable style={styles.sideAction} onPress={handlePickImage} disabled={analyzing}>
              <View style={styles.sideCircle}>
                <Ionicons name="images-outline" size={24} color={COLORS.white} />
              </View>
              <Text style={styles.sideLabel}>Galerie</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.shutterOuter, pressed && { transform: [{ scale: 0.94 }] }]}
              onPress={handleCapture}
              disabled={analyzing}
            >
              <View style={styles.shutterInner}>
                <Ionicons name="scan" size={28} color={COLORS.primary} />
              </View>
            </Pressable>

            <View style={styles.rightControls}>
              <Pressable
                style={styles.smallCircle}
                onPress={() => setTorch((t) => !t)}
                hitSlop={8}
              >
                <Ionicons
                  name={torch ? 'flash' : 'flash-outline'}
                  size={20}
                  color={torch ? COLORS.accent : COLORS.white}
                />
              </Pressable>
              <Pressable
                style={styles.smallCircle}
                onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}
                hitSlop={8}
              >
                <Ionicons name="camera-reverse-outline" size={20} color={COLORS.white} />
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* Analyzing Overlay */}
      {analyzing && (
        <View style={styles.analyzingOverlay}>
          {previewUri && <Image source={{ uri: previewUri }} style={styles.analyzingThumb} />}
          <View style={styles.analyzingCard}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.analyzingTitle}>Analyse en cours…</Text>
            <Text style={styles.analyzingSub}>
              {engineStatus.engine === 'onnx-native'
                ? 'Inférence ONNX locale sur l’appareil'
                : 'Préparation du résultat (mode démo)'}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

function TipRow({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.tipRow}>
      <Ionicons name={icon as any} size={18} color={COLORS.primaryMid} />
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.black },
  permissionContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 14,
  },
  logoMark: {
    width: 84,
    height: 84,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    ...SHADOW.floating,
  },
  permTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.text,
  },
  permSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  tipsCard: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    gap: 12,
    marginVertical: 8,
    ...SHADOW.card,
  },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tipText: { flex: 1, fontSize: 13.5, color: COLORS.text },
  permBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 15,
    borderRadius: RADIUS.md,
    marginTop: 4,
  },
  permBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  secondaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    paddingVertical: 14,
    borderRadius: RADIUS.md,
  },
  secondaryBtnText: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },

  cameraWrap: { flex: 1, backgroundColor: COLORS.black },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    zIndex: 10,
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(10,15,12,0.58)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  brandText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
  },
  frameArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  frameBox: {
    width: 256,
    height: 256,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderColor: COLORS.accent,
  },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: 18 },
  tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: 18 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: 18 },
  br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: 18 },
  hintPill: {
    backgroundColor: 'rgba(10,15,12,0.58)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  hintText: { color: COLORS.white, fontSize: 13, fontWeight: '600' },

  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingTop: 18,
    backgroundColor: 'rgba(10,15,12,0.45)',
  },
  sideAction: { alignItems: 'center', gap: 5, width: 64 },
  sideCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideLabel: { color: COLORS.white, fontSize: 11.5, fontWeight: '600' },
  shutterOuter: {
    width: 78,
    height: 78,
    borderRadius: 39,
    borderWidth: 4,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  shutterInner: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightControls: {
    width: 64,
    gap: 10,
    alignItems: 'center',
  },
  smallCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  analyzingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10,15,12,0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    zIndex: 50,
  },
  analyzingThumb: {
    width: 140,
    height: 140,
    borderRadius: RADIUS.lg,
    borderWidth: 3,
    borderColor: COLORS.white,
  },
  analyzingCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 28,
    paddingVertical: 20,
    alignItems: 'center',
    gap: 8,
  },
  analyzingTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  analyzingSub: { fontSize: 12.5, color: COLORS.textMuted },
});
