import { DefaultTheme } from 'react-native-paper'

// Modern, vibrant color palette
export const colors = {
    // Primary gradient colors
    primaryDark: '#1a1a2e',
    primary: '#16213e',
    primaryLight: '#0f3460',

    // Accent colors
    accent: '#e94560',
    accentLight: '#ff6b6b',

    // Semantic colors
    success: '#00c853',
    successLight: '#69f0ae',
    warning: '#ffab00',
    warningLight: '#ffd740',
    error: '#ff1744',
    errorLight: '#ff8a80',

    // Neutral colors
    background: '#0a0a0f',
    surface: '#16161e',
    surfaceLight: '#1e1e2a',
    card: '#1a1a2e',

    // Text colors
    textPrimary: '#ffffff',
    textSecondary: '#a0a0b0',
    textMuted: '#6c6c7c',

    // Gradients (for reference)
    gradientStart: '#e94560',
    gradientEnd: '#0f3460',
}

export const theme = {
    ...DefaultTheme,
    dark: true,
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
    primary: [colors.accent, colors.primaryLight],
    success: [colors.success, colors.successLight],
    surface: [colors.surface, colors.surfaceLight],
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
