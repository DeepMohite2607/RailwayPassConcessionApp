import { DefaultTheme } from 'react-native-paper'

// ═══════════════════════════════════════════════════
//  PVPPCOE&VA — Indigo Lavender Pink Theme
//  #6367FF · #8494FF · #C9BEFF · #FFDBFD
// ═══════════════════════════════════════════════════

export const colors = {
    // Core brand — vivid indigo
    primary: '#6367FF',
    primaryDark: '#4A4ED9',
    primaryDeep: '#3538B2',
    primaryLight: '#8494FF',

    // Lavender accents
    accent: '#6367FF',
    accentLight: '#8494FF',
    accentSoft: '#C9BEFF',
    accentPink: '#FFDBFD',

    // Semantic colors
    success: '#34D399',
    successLight: '#6EE7B7',
    successMuted: 'rgba(52,211,153,0.12)',
    warning: '#FBBF24',
    warningLight: '#FDE68A',
    warningMuted: 'rgba(251,191,36,0.12)',
    error: '#F87171',
    errorLight: '#FCA5A5',
    errorMuted: 'rgba(248,113,113,0.12)',
    info: '#60A5FA',
    infoMuted: 'rgba(96,165,250,0.12)',

    // Backgrounds
    background: '#F6F5FF',
    surface: '#FFFFFF',
    surfaceLight: '#F0EEFF',
    surfaceElevated: '#FFFFFF',
    card: '#FFFFFF',

    // Text hierarchy
    textPrimary: '#1E1B3A',
    textSecondary: '#6E6B8A',
    textMuted: '#A09DB8',
    textOnDark: '#FFFFFF',
    textOnDarkMuted: 'rgba(255,255,255,0.70)',

    // Borders & dividers
    border: '#E8E5F5',
    borderLight: '#F0EEFF',
    divider: '#EBE8F6',
    overlay: 'rgba(30, 27, 58, 0.55)',

    // Tinted surfaces
    tintedSurface: 'rgba(99,103,255,0.06)',
    tintedBorder: 'rgba(99,103,255,0.12)',
    tintedGlow: 'rgba(99,103,255,0.20)',

    // Glass on dark headers
    glassCard: 'rgba(255,255,255,0.10)',
    glassBorder: 'rgba(255,255,255,0.15)',
    glassActive: 'rgba(255,255,255,0.18)',

    // Pink tinted
    pinkSurface: 'rgba(255,219,253,0.15)',
    pinkBorder: 'rgba(255,219,253,0.30)',

    // Backward compatible aliases
    purpleTint: 'rgba(99,103,255,0.08)',
    purpleBorder: 'rgba(99,103,255,0.14)',
    purpleGlow: 'rgba(99,103,255,0.22)',

    // Gradients reference
    gradientStart: '#6367FF',
    gradientMid: '#8494FF',
    gradientEnd: '#C9BEFF',

    // NEW — extra utility
    gold: '#FBBF24',
    goldMuted: 'rgba(251,191,36,0.12)',
    accentMuted: 'rgba(99,103,255,0.12)',
    navyGlass: 'rgba(255,255,255,0.10)',
    navyGlassBorder: 'rgba(255,255,255,0.15)',
}

export const theme = {
    ...DefaultTheme,
    dark: false,
    colors: {
        ...DefaultTheme.colors,
        primary: colors.primary,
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
    header: ['#6367FF', '#4A4ED9', '#3538B2'],
    headerSoft: ['#8494FF', '#6367FF'],
    accent: ['#6367FF', '#4A4ED9'],
    lavender: ['#C9BEFF', '#8494FF'],
    pink: ['#FFDBFD', '#C9BEFF'],
    pinkAccent: ['#FFDBFD', '#F0EEFF'],
    success: ['#34D399', '#10B981'],
    warning: ['#FBBF24', '#F59E0B'],
    error: ['#F87171', '#EF4444'],
    surface: ['#FFFFFF', '#F6F5FF'],
    cardGlow: ['rgba(99,103,255,0.08)', 'rgba(201,190,255,0.04)'],
}

// Spacing system (8pt grid)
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
    xs: 6,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 28,
    xxxl: 36,
    full: 9999,
}

// Elevation / Shadows
export const shadows = {
    sm: {
        shadowColor: '#6367FF',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 2,
    },
    md: {
        shadowColor: '#6367FF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.10,
        shadowRadius: 16,
        elevation: 4,
    },
    lg: {
        shadowColor: '#6367FF',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.14,
        shadowRadius: 24,
        elevation: 8,
    },
}
