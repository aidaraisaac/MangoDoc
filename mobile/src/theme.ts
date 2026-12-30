export const COLORS = {
  // Botanical deep emerald & warm mango palette
  primary: '#14532D',        // Deep mango leaf green
  primaryMid: '#1F6F43',     // Active emerald
  primaryLight: '#DCFCE7',   // Soft mint tint
  accent: '#EA8C00',         // Ripe mango gold
  accentLight: '#FEF3C7',    // Soft mango wash

  background: '#F6F8F5',     // Crisp warm off-white
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2EC',
  border: '#DFE6DC',

  text: '#132018',
  textMuted: '#53645A',
  textSubtle: '#7B8A81',

  // Severity colors
  healthy: '#16A34A',
  healthyBg: '#DCFCE7',
  low: '#0284C7',
  lowBg: '#E0F2FE',
  medium: '#D97706',
  mediumBg: '#FEF3C7',
  high: '#DC2626',
  highBg: '#FEE2E2',

  white: '#FFFFFF',
  black: '#0A0F0C',
  overlay: 'rgba(10, 15, 12, 0.55)',
} as const;

export const RADIUS = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
} as const;

export const SHADOW = {
  card: {
    shadowColor: '#0F2417',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  floating: {
    shadowColor: '#0F2417',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 8,
  },
} as const;
