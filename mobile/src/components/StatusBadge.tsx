import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS } from '../theme';
import { InferenceEngine, SeverityLevel } from '../types';

export function severityColors(level: SeverityLevel): { fg: string; bg: string } {
  switch (level) {
    case 'healthy':
      return { fg: COLORS.healthy, bg: COLORS.healthyBg };
    case 'low':
      return { fg: COLORS.low, bg: COLORS.lowBg };
    case 'medium':
      return { fg: COLORS.medium, bg: COLORS.mediumBg };
    case 'high':
      return { fg: COLORS.high, bg: COLORS.highBg };
  }
}

export function SeverityBadge({ level, label }: { level: SeverityLevel; label: string }) {
  const palette = severityColors(level);
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <View style={[styles.dot, { backgroundColor: palette.fg }]} />
      <Text style={[styles.badgeText, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

export function EngineBadge({ engine, compact = false }: { engine: InferenceEngine; compact?: boolean }) {
  const isOffline = engine === 'onnx-native';
  return (
    <View
      style={[
        styles.engineBadge,
        { backgroundColor: isOffline ? COLORS.primaryLight : COLORS.accentLight },
      ]}
    >
      <Ionicons
        name={isOffline ? 'hardware-chip-outline' : 'flask-outline'}
        size={compact ? 12 : 14}
        color={isOffline ? COLORS.primary : '#92400E'}
      />
      <Text
        style={[
          styles.engineText,
          { color: isOffline ? COLORS.primary : '#92400E', fontSize: compact ? 11 : 12 },
        ]}
      >
        {isOffline ? 'IA hors-ligne' : 'Mode démo'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  engineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  engineText: {
    fontWeight: '700',
  },
});
