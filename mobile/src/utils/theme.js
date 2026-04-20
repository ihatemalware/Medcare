// src/utils/theme.js
export const COLORS = {
  // Primary palette
  primary: '#0F4C81',       // Deep medical blue
  primaryLight: '#1A6BB5',
  primaryDark: '#0A3560',

  // Accent
  accent: '#00C48C',        // Health green
  accentLight: '#33D4A6',
  accentDark: '#009E72',

  // Emergency red
  emergency: '#E53935',
  emergencyLight: '#FF6659',
  emergencyDark: '#AB000D',

  // Warning
  warning: '#FF8F00',
  warningLight: '#FFB74D',

  // Neutrals
  white: '#FFFFFF',
  background: '#F4F7FB',
  surface: '#FFFFFF',
  border: '#E0E8F0',
  divider: '#EEF2F7',

  // Text
  textPrimary: '#1A2B47',
  textSecondary: '#5A7395',
  textMuted: '#9AB0C8',
  textOnDark: '#FFFFFF',

  // Status
  success: '#2E7D32',
  info: '#1565C0',
  danger: '#C62828',

  // Gradients (used as array for LinearGradient)
  gradientPrimary: ['#0F4C81', '#1A6BB5'],
  gradientEmergency: ['#C62828', '#E53935'],
  gradientAccent: ['#009E72', '#00C48C'],
  gradientDark: ['#1A2B47', '#0F4C81'],
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  sizes: {
    xs: 11,
    sm: 13,
    md: 15,
    lg: 17,
    xl: 20,
    xxl: 24,
    xxxl: 30,
    display: 36,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  section: 40,
};

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#1A2B47',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#1A2B47',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 5,
  },
  lg: {
    shadowColor: '#1A2B47',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
};
