import React, { useState } from 'react'
import {
    View, StyleSheet, ScrollView, TouchableOpacity,
    StatusBar, Switch,
} from 'react-native'
import { Text } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { colors, spacing, elevation } from '../../constants/theme'

// ─── Theme Options ────────────────────────────────────────────────────────────
const THEMES = [
    { id: 'system', label: 'System', icon: 'theme-light-dark', desc: 'Follow device setting' },
    { id: 'light',  label: 'Light',  icon: 'white-balance-sunny', desc: 'Classic bright look' },
    { id: 'dark',   label: 'Dark',   icon: 'moon-waning-crescent', desc: 'Easy on the eyes' },
]

// ─── Accent Colors ────────────────────────────────────────────────────────────
const ACCENTS = [
    { id: 'blue',   color: '#3B82F6', label: 'Ocean' },
    { id: 'purple', color: '#8B5CF6', label: 'Violet' },
    { id: 'green',  color: '#10B981', label: 'Mint' },
    { id: 'orange', color: '#F59E0B', label: 'Amber' },
    { id: 'rose',   color: '#F43F5E', label: 'Rose' },
    { id: 'teal',   color: '#14B8A6', label: 'Teal' },
]

// ─── Font Sizes ───────────────────────────────────────────────────────────────
const FONT_SIZES = [
    { id: 'small',  label: 'Small',  scale: 0.9 },
    { id: 'medium', label: 'Medium', scale: 1.0 },
    { id: 'large',  label: 'Large',  scale: 1.15 },
]

// ─── Section wrapper ──────────────────────────────────────────────────────────
function Section({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionLabel}>{label}</Text>
            <View style={styles.sectionCard}>{children}</View>
        </View>
    )
}

// ─── Toggle Row ───────────────────────────────────────────────────────────────
function ToggleRow({
    icon, color, title, subtitle, value, onChange,
}: { icon: string; color: string; title: string; subtitle: string; value: boolean; onChange: (v: boolean) => void }) {
    return (
        <View style={styles.toggleRow}>
            <View style={[styles.rowIcon, { backgroundColor: color + '18' }]}>
                <MaterialCommunityIcons name={icon as any} size={20} color={color} />
            </View>
            <View style={styles.rowContent}>
                <Text style={styles.rowTitle}>{title}</Text>
                <Text style={styles.rowSub}>{subtitle}</Text>
            </View>
            <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ false: colors.borderLight, true: colors.accent + '80' }}
                thumbColor={value ? colors.accent : colors.surface}
            />
        </View>
    )
}

export default function AppearanceScreen() {
    const navigation = useNavigation()

    const [theme,       setTheme]       = useState<string>('system')
    const [accent,      setAccent]      = useState<string>('blue')
    const [fontSize,    setFontSize]    = useState<string>('medium')
    const [animations,  setAnimations]  = useState(true)
    const [compactMode, setCompactMode] = useState(false)
    const [boldText,    setBoldText]    = useState(false)
    const [reduceMotion, setReduceMotion] = useState(false)

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />

            {/* Header */}
            <LinearGradient
                colors={['#6D28D9', '#8B5CF6']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <View style={styles.headerIconWrap}>
                        <MaterialCommunityIcons name="palette-outline" size={28} color="#fff" />
                    </View>
                    <Text style={styles.headerTitle}>Appearance</Text>
                    <Text style={styles.headerSub}>Personalise your experience</Text>
                </View>
            </LinearGradient>

            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* ── THEME ─────────────────────────────────────────────── */}
                <Section label="Theme Mode">
                    <View style={styles.themeRow}>
                        {THEMES.map(t => {
                            const active = theme === t.id
                            return (
                                <TouchableOpacity
                                    key={t.id}
                                    onPress={() => setTheme(t.id)}
                                    activeOpacity={0.8}
                                    style={[styles.themeCard, active && styles.themeCardActive]}
                                >
                                    <View style={[styles.themeIconWrap, { backgroundColor: active ? '#fff' : colors.borderLight }]}>
                                        <MaterialCommunityIcons
                                            name={t.icon as any}
                                            size={22}
                                            color={active ? '#8B5CF6' : colors.textMuted}
                                        />
                                    </View>
                                    <Text style={[styles.themeLabel, active && styles.themeLabelActive]}>{t.label}</Text>
                                    <Text style={[styles.themeDesc, active && { color: 'rgba(255,255,255,0.75)' }]}>{t.desc}</Text>
                                    {active && (
                                        <View style={styles.themeCheck}>
                                            <MaterialCommunityIcons name="check-circle" size={14} color="#fff" />
                                        </View>
                                    )}
                                </TouchableOpacity>
                            )
                        })}
                    </View>
                </Section>

                {/* ── ACCENT COLOR ──────────────────────────────────────── */}
                <Section label="Accent Color">
                    <View style={styles.accentGrid}>
                        {ACCENTS.map(a => {
                            const active = accent === a.id
                            return (
                                <TouchableOpacity
                                    key={a.id}
                                    onPress={() => setAccent(a.id)}
                                    activeOpacity={0.8}
                                    style={styles.accentItem}
                                >
                                    <View style={[
                                        styles.accentCircle,
                                        { backgroundColor: a.color },
                                        active && { borderWidth: 3, borderColor: a.color, transform: [{ scale: 1.15 }] },
                                    ]}>
                                        {active && <MaterialCommunityIcons name="check" size={16} color="#fff" />}
                                    </View>
                                    <Text style={[styles.accentLabel, active && { color: a.color, fontWeight: '700' }]}>
                                        {a.label}
                                    </Text>
                                </TouchableOpacity>
                            )
                        })}
                    </View>
                </Section>

                {/* ── FONT SIZE ─────────────────────────────────────────── */}
                <Section label="Text Size">
                    <View style={styles.fontRow}>
                        {FONT_SIZES.map(f => {
                            const active = fontSize === f.id
                            return (
                                <TouchableOpacity
                                    key={f.id}
                                    onPress={() => setFontSize(f.id)}
                                    activeOpacity={0.8}
                                    style={[styles.fontChip, active && styles.fontChipActive]}
                                >
                                    <Text style={[
                                        styles.fontChipSample,
                                        { fontSize: 14 * f.scale },
                                        active && { color: '#fff' },
                                    ]}>Aa</Text>
                                    <Text style={[styles.fontChipLabel, active && { color: 'rgba(255,255,255,0.85)' }]}>
                                        {f.label}
                                    </Text>
                                </TouchableOpacity>
                            )
                        })}
                    </View>
                    <Text style={styles.fontPreview}>
                        {'Preview: '}
                        <Text style={{ fontSize: fontSize === 'small' ? 12 : fontSize === 'large' ? 16 : 14, color: colors.textPrimary }}>
                            The quick brown fox jumps over the lazy dog.
                        </Text>
                    </Text>
                </Section>

                {/* ── DISPLAY ───────────────────────────────────────────── */}
                <Section label="Display">
                    <ToggleRow
                        icon="motion-play-outline"
                        color="#8B5CF6"
                        title="Animations"
                        subtitle="Enable screen transitions and micro-animations"
                        value={animations}
                        onChange={setAnimations}
                    />
                    <View style={styles.rowDivider} />
                    <ToggleRow
                        icon="view-compact-outline"
                        color={colors.primary}
                        title="Compact Mode"
                        subtitle="Reduce spacing between elements"
                        value={compactMode}
                        onChange={setCompactMode}
                    />
                    <View style={styles.rowDivider} />
                    <ToggleRow
                        icon="format-bold"
                        color={colors.accent}
                        title="Bold Text"
                        subtitle="Make all text heavier for readability"
                        value={boldText}
                        onChange={setBoldText}
                    />
                    <View style={styles.rowDivider} />
                    <ToggleRow
                        icon="run-fast"
                        color={colors.success}
                        title="Reduce Motion"
                        subtitle="Minimise movement for motion sensitivity"
                        value={reduceMotion}
                        onChange={setReduceMotion}
                    />
                </Section>

                {/* ── SAVE BUTTON ───────────────────────────────────────── */}
                <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => navigation.goBack()}
                    style={styles.saveBtn}
                >
                    <LinearGradient
                        colors={['#6D28D9', '#8B5CF6']}
                        style={styles.saveBtnGrad}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    >
                        <MaterialCommunityIcons name="check-circle-outline" size={20} color="#fff" />
                        <Text style={styles.saveBtnText}>Save Preferences</Text>
                    </LinearGradient>
                </TouchableOpacity>

                {/* Reset */}
                <TouchableOpacity activeOpacity={0.75} style={styles.resetBtn}
                    onPress={() => {
                        setTheme('system'); setAccent('blue'); setFontSize('medium')
                        setAnimations(true); setCompactMode(false); setBoldText(false); setReduceMotion(false)
                    }}>
                    <Text style={styles.resetText}>Reset to Defaults</Text>
                </TouchableOpacity>

            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    header: {
        paddingTop: 52, paddingBottom: 28, paddingHorizontal: spacing.lg,
        alignItems: 'center',
    },
    backBtn: {
        position: 'absolute', top: 52, left: spacing.lg,
        width: 38, height: 38, borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.18)',
        justifyContent: 'center', alignItems: 'center',
    },
    headerCenter: { alignItems: 'center' },
    headerIconWrap: {
        width: 60, height: 60, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center', alignItems: 'center', marginBottom: 12,
    },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
    headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4 },

    scroll: { flex: 1 },
    scrollContent: { padding: spacing.lg, paddingBottom: 80 },

    section: { marginBottom: 24 },
    sectionLabel: {
        fontSize: 11, color: colors.textMuted, fontWeight: '700',
        textTransform: 'uppercase', letterSpacing: 1.2,
        marginBottom: 12, marginLeft: 2,
    },
    sectionCard: {
        backgroundColor: colors.surface, borderRadius: 18,
        borderWidth: 1, borderColor: colors.border,
        overflow: 'hidden', padding: 14, ...elevation.sm,
    },

    // Theme
    themeRow: { flexDirection: 'row', gap: 10 },
    themeCard: {
        flex: 1, borderRadius: 14, padding: 14, alignItems: 'center',
        backgroundColor: colors.background, borderWidth: 1.5, borderColor: colors.border,
        position: 'relative',
    },
    themeCardActive: { backgroundColor: '#8B5CF6', borderColor: '#8B5CF6' },
    themeIconWrap: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
    themeLabel: { fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
    themeLabelActive: { color: '#fff' },
    themeDesc: { fontSize: 10, color: colors.textMuted, textAlign: 'center' },
    themeCheck: { position: 'absolute', top: 8, right: 8 },

    // Accent
    accentGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'space-around', paddingVertical: 4 },
    accentItem: { alignItems: 'center', gap: 6 },
    accentCircle: {
        width: 40, height: 40, borderRadius: 20,
        justifyContent: 'center', alignItems: 'center',
    },
    accentLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },

    // Font
    fontRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
    fontChip: {
        flex: 1, alignItems: 'center', gap: 4,
        paddingVertical: 14, borderRadius: 14,
        backgroundColor: colors.background, borderWidth: 1.5, borderColor: colors.border,
    },
    fontChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
    fontChipSample: { fontWeight: '800', color: colors.textPrimary },
    fontChipLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '600' },
    fontPreview: { fontSize: 12, color: colors.textMuted, lineHeight: 18 },

    // Toggle rows
    toggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
    rowIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
    rowContent: { flex: 1 },
    rowTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
    rowSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
    rowDivider: { height: 1, backgroundColor: colors.borderLight, marginVertical: 10 },

    saveBtn: { borderRadius: 16, overflow: 'hidden', marginBottom: 14 },
    saveBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16 },
    saveBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },

    resetBtn: { alignItems: 'center', paddingVertical: 10 },
    resetText: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
})