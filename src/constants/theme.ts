import { DefaultTheme } from 'react-native-paper'

// Premium White & Purple Color Palette
export const colors = {
    // Primary purple gradient colors
    primaryDark: '#4A1A8A',
    primary: '#6C3CE0',
    primaryLight: '#8B5CF6',

    // Accent colors
    accent: '#7C3AED',
    accentLight: '#A78BFA',

    // Semantic colors
    success: '#10B981',
    successLight: '#6EE7B7',
    warning: '#F59E0B',
    warningLight: '#FCD34D',
    error: '#EF4444',
    errorLight: '#FCA5A5',

    // Neutral colors — light/white theme
    background: '#F8F7FF',
    surface: '#FFFFFF',
    surfaceLight: '#F3F0FF',
    card: '#FFFFFF',

    // Text colors — dark on light
    textPrimary: '#1E1B4B',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',

    // Special purple tints
    purpleTint: 'rgba(124, 58, 237, 0.08)',
    purpleBorder: 'rgba(124, 58, 237, 0.15)',
    purpleGlow: 'rgba(124, 58, 237, 0.25)',

    // Gradients (for reference)
    gradientStart: '#7C3AED',
    gradientMid: '#6C3CE0',
    gradientEnd: '#4A1A8A',
}

export const theme = {
    ...DefaultTheme,
    dark: false,
    colors: {
        ...DefaultTheme.colors,
        primary: colors.accent,
        accent: colors.accentLight,
        background: colors.background,
        surface: colors.surface,
        text: colors.textPrimary,
        error: colors.error,
        placeholder: colors.textMuted,
        onSurface: colors.textPrimary,
    },
}

// Gradient presets
export const gradients = {
    primary: [colors.accent, colors.primaryDark],
    success: [colors.success, colors.successLight],
    surface: [colors.surface, colors.surfaceLight],
    purple: [colors.primaryLight, colors.primaryDark],
    card: ['#FFFFFF', '#F8F7FF'],
}

// Spacing system
export const spacing = {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
}

// Border radius
export const borderRadius = {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
    xxxl: 40,
    full: 9999,
}
