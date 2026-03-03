import { DefaultTheme } from 'react-native-paper'

// ─── Professional Education App Theme ───────────────────────────────────────
// Clean, light-leaning palette with trustworthy blue-indigo tones.
// Accent is a confident indigo-blue, not aggressive red.

export const colors = {
    // ── Backgrounds ───────────────────────────────────────────────────────────
    background:     '#F4F6FB',   // Soft cool white — easy on eyes
    backgroundAlt:  '#EEF1F8',   // Slightly deeper for contrast sections

    // ── Surfaces / Cards ──────────────────────────────────────────────────────
    surface:        '#FFFFFF',   // Pure white card
    surfaceLight:   '#F0F3FA',   // Subtle tinted surface
    surfaceDark:    '#E4E9F5',   // For dividers, pressed states

    // ── Primary Brand (Header / Nav) ──────────────────────────────────────────
    primaryDark:    '#8584a8e3',   // Deep navy — strong, authoritative
    primary:        '#2C3E9E',   // Royal indigo — main brand
    primaryLight:   '#4A5FBF',   // Medium indigo for secondary elements
    primaryPale:    '#DCE3FA',   // Very light indigo tint for backgrounds

    // ── Accent (CTAs / Highlights) ────────────────────────────────────────────
    accent:         '#3D5AF1',   // Vivid indigo-blue — trustworthy, modern
    accentLight:    '#6B82F5',   // Lighter for hover / pressed
    accentPale:     '#E8ECFE',   // Chip backgrounds, tags

    // ── Semantic ─────────────────────────────────────────────────────────────
    success:        '#1DB069',   // Professional green
    successLight:   '#D4F3E7',   // Pale green bg
    successText:    '#0E7A47',   // Dark green text on pale bg

    warning:        '#E8920A',   // Amber — clear but not garish
    warningLight:   '#FEF0D6',   // Pale amber bg
    warningText:    '#9A5F00',

    error:          '#D93025',   // Standard error red
    errorLight:     '#FDECEA',   // Pale red bg
    errorText:      '#9B1C14',

    info:           '#0077CC',   // Info blue
    infoLight:      '#DCF0FF',
    infoText:       '#00508A',

    // ── Text ──────────────────────────────────────────────────────────────────
    textPrimary:    '#111827',   // Near-black — maximum readability
    textSecondary:  '#0c0e12',   // Secondary gray
    textMuted:      '#9CA3AF',   // Placeholder / hints
    textOnDark:     '#FFFFFF',   // Text placed on dark/primary bg
    textOnAccent:   '#FFFFFF',

    // ── Border / Dividers ────────────────────────────────────────────────────
    border:         '#DDE3EF',
    borderLight:    '#EEF1F8',

    // ── Gradient reference colors ─────────────────────────────────────────────
    gradientStart:  '#2C3E9E',
    gradientMid:    '#3D5AF1',
    gradientEnd:    '#6B82F5',

    // ── Shadows (reference for elevation helpers) ─────────────────────────────
    shadowColor:    '#1B2A6B',
}

export const theme = {
    ...DefaultTheme,
    dark: false,
    colors: {
        ...DefaultTheme.colors,
        primary:            colors.accent,
        accent:             colors.accentLight,
        background:         colors.background,
        surface:            colors.surface,
        text:               colors.textPrimary,
        error:              colors.error,
        placeholder:        colors.textMuted,
        onSurface:          colors.textPrimary,
        onBackground:       colors.textPrimary,
        notification:       colors.accent,
        outline:            colors.border,
    },
}

// ─── Gradient Presets ─────────────────────────────────────────────────────────
export const gradients = {
    // Headers, hero banners
    header:         [colors.primaryDark, colors.primary, colors.primaryLight] as string[],
    // CTA buttons
    cta:            [colors.accent, colors.accentLight] as string[],
    // Success states
    success:        [colors.success, '#27C67A'] as string[],
    // Subtle card tints
    card:           [colors.surface, colors.surfaceLight] as string[],
    // Pale indigo backgrounds (banners, chips)
    accentPale:     [colors.primaryPale, colors.accentPale] as string[],
}

// ─── Spacing ─────────────────────────────────────────────────────────────────
export const spacing = {
    xs:   4,
    sm:   8,
    md:   16,
    lg:   24,
    xl:   32,
    xxl:  48,
}

// ─── Border Radius ────────────────────────────────────────────────────────────
export const borderRadius = {
    sm:   6,
    md:   10,
    lg:   14,
    xl:   20,
    xxl:  28,
    xxxl: 40,
    full: 9999,
}

// ─── Typography scale ─────────────────────────────────────────────────────────
export const typography = {
    displayLarge:  { fontSize: 32, fontWeight: '800' as const, letterSpacing: -0.8, color: colors.textPrimary },
    displayMedium: { fontSize: 26, fontWeight: '700' as const, letterSpacing: -0.5, color: colors.textPrimary },
    headline:      { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.3, color: colors.textPrimary },
    title:         { fontSize: 17, fontWeight: '600' as const, letterSpacing: -0.2, color: colors.textPrimary },
    body:          { fontSize: 15, fontWeight: '400' as const, lineHeight: 23,       color: colors.textSecondary },
    bodyBold:      { fontSize: 15, fontWeight: '600' as const, lineHeight: 23,       color: colors.textPrimary },
    caption:       { fontSize: 12, fontWeight: '500' as const, letterSpacing: 0.2,   color: colors.textMuted },
    label:         { fontSize: 11, fontWeight: '700' as const, letterSpacing: 0.8,   color: colors.textMuted, textTransform: 'uppercase' as const },
}

// ─── Elevation / Shadow helpers ───────────────────────────────────────────────
export const elevation = {
    sm: {
        shadowColor: colors.shadowColor,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    md: {
        shadowColor: colors.shadowColor,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.09,
        shadowRadius: 12,
        elevation: 5,
    },
    lg: {
        shadowColor: colors.shadowColor,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
        elevation: 10,
    },
}

// ─── Status helpers (reusable across screens) ─────────────────────────────────
export const statusConfig = {
    pending: {
        color:       colors.warning,
        background:  colors.warningLight,
        textColor:   colors.warningText,
        icon:        'clock-outline',
        label:       'Pending',
    },
    approved: {
        color:       colors.success,
        background:  colors.successLight,
        textColor:   colors.successText,
        icon:        'check-circle-outline',
        label:       'Approved',
    },
    rejected: {
        color:       colors.error,
        background:  colors.errorLight,
        textColor:   colors.errorText,
        icon:        'close-circle-outline',
        label:       'Rejected',
    },
} as const