import React, { useState } from 'react'
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, StatusBar } from 'react-native'
import { Text, TextInput, Snackbar, ActivityIndicator } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { supabase } from '../../services/supabase'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, elevation } from '../../constants/theme'

const YEAR_OPTIONS = ['First Year', 'Second Year', 'Third Year', 'Fourth Year']
const DEPT_OPTIONS = ['Computer Engg.', 'IT', 'EXTC', 'Mechanical', 'Civil', 'Visual Arts']

function FormField({ label, icon, value, onChange, multiline, color = colors.accent }: {
    label: string; icon: string; value: string;
    onChange: (v: string) => void; multiline?: boolean; color?: string
}) {
    const [focused, setFocused] = useState(false)
    return (
        <View style={[styles.fieldWrap, focused && { borderColor: color, backgroundColor: color + '06' }]}>
            <View style={[styles.fieldIcon, { backgroundColor: focused ? color + '18' : colors.surfaceLight }]}>
                <MaterialCommunityIcons name={icon as any} size={16} color={focused ? color : colors.textMuted} />
            </View>
            <TextInput
                label={label}
                value={value}
                onChangeText={onChange}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                mode="flat"
                multiline={multiline}
                numberOfLines={multiline ? 3 : 1}
                underlineColor="transparent"
                activeUnderlineColor="transparent"
                textColor={colors.textPrimary}
                style={styles.fieldInput}
                theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
            />
        </View>
    )
}

function QuickChips({ options, selected, onSelect, color = colors.accent }: {
    options: string[]; selected: string; onSelect: (v: string) => void; color?: string
}) {
    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {options.map(opt => (
                <TouchableOpacity
                    key={opt} onPress={() => onSelect(opt)} activeOpacity={0.8}
                    style={[styles.chip, selected === opt && { borderColor: color, backgroundColor: color + '12' }]}
                >
                    {selected === opt && <MaterialCommunityIcons name="check" size={11} color={color} />}
                    <Text style={[styles.chipText, selected === opt && { color, fontWeight: '700' }]}>{opt}</Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
    )
}

export default function EditProfileScreen() {
    const navigation = useNavigation()
    const { profile, user, refreshProfile } = useAuthStore()
    const [loading, setLoading] = useState(false)
    const [toastVisible, setToastVisible] = useState(false)

    const [fullName, setFullName]       = useState(profile?.full_name || '')
    const [rollNumber, setRollNumber]   = useState(profile?.roll_number || '')
    const [department, setDepartment]   = useState(profile?.department || '')
    const [year, setYear]               = useState(profile?.year || '')
    const [homeAddress, setHomeAddress] = useState(profile?.home_address || '')

    const completeness = [fullName, rollNumber, department, year, homeAddress].filter(Boolean).length
    const pct = Math.round((completeness / 5) * 100)

    async function handleUpdate() {
        if (!fullName || !rollNumber || !department || !year || !homeAddress) {
            Alert.alert('Incomplete Profile', 'Please fill in all fields.')
            return
        }
        setLoading(true)
        try {
            const { error } = await supabase.from('profiles')
                .update({ full_name: fullName, roll_number: rollNumber, department, year, home_address: homeAddress })
                .eq('id', user?.id)
            if (error) throw error
            await refreshProfile()
            setToastVisible(true)
            setTimeout(() => navigation.goBack(), 1600)
        } catch (e: any) {
            Alert.alert('Update Failed', e.message)
        } finally { setLoading(false) }
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />

            <LinearGradient
                colors={[colors.primaryDark, colors.primary, colors.primaryLight]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={styles.headerRow}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Edit Profile</Text>
                    <View style={{ width: 40 }} />
                </View>

                {/* Avatar + completeness */}
                <View style={styles.avatarSection}>
                    <View style={styles.avatarCircle}>
                        <Text style={styles.avatarInitial}>{(fullName || 'U').charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={styles.avatarInfo}>
                        <Text style={styles.avatarName}>{fullName || 'Your Name'}</Text>
                        <Text style={styles.avatarEmail}>{user?.email}</Text>
                        <View style={styles.progressTrack}>
                            <View style={[styles.progressFill, { width: `${pct}%` as any }]} />
                        </View>
                        <Text style={styles.progressLabel}>{pct}% profile complete</Text>
                    </View>
                </View>
            </LinearGradient>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

                    <Text style={styles.groupLabel}>Personal Information</Text>
                    <FormField label="Full Name" icon="account-outline" value={fullName} onChange={setFullName} color={colors.accent} />
                    <FormField label="Roll / ID Number" icon="identifier" value={rollNumber} onChange={setRollNumber} color={colors.primary} />

                    <Text style={styles.groupLabel}>Department</Text>
                    <FormField label="Department" icon="book-education-outline" value={department} onChange={setDepartment} color={colors.success} />
                    <QuickChips options={DEPT_OPTIONS} selected={department} onSelect={setDepartment} color={colors.success} />

                    <Text style={styles.groupLabel}>Year of Study</Text>
                    <QuickChips options={YEAR_OPTIONS} selected={year} onSelect={setYear} color={colors.warning} />

                    <Text style={styles.groupLabel}>Address</Text>
                    <FormField label="Home Address" icon="home-city-outline" value={homeAddress} onChange={setHomeAddress} multiline color="#FF7043" />

                    <TouchableOpacity onPress={handleUpdate} disabled={loading} activeOpacity={0.88} style={styles.saveWrap}>
                        <LinearGradient
                            colors={loading ? [colors.border, colors.surfaceDark] : [colors.accent, colors.accentLight]}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                            style={styles.saveBtn}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <>
                                    <MaterialCommunityIcons name="content-save-outline" size={20} color="#fff" />
                                    <Text style={styles.saveBtnText}>Save Changes</Text>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>

                    <View style={styles.secureRow}>
                        <MaterialCommunityIcons name="lock-outline" size={14} color={colors.textMuted} />
                        <Text style={styles.secureText}>Your information is encrypted and securely stored.</Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <Snackbar visible={toastVisible} onDismiss={() => setToastVisible(false)} duration={2000} style={styles.snackbar}>
                ✓ Profile updated successfully!
            </Snackbar>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    header: {
        paddingTop: 54, paddingHorizontal: spacing.lg, paddingBottom: 24,
        borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },

    avatarSection: { flexDirection: 'row', alignItems: 'center' },
    avatarCircle: {
        width: 68, height: 68, borderRadius: 22, marginRight: 16,
        backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center',
    },
    avatarInitial: { fontSize: 28, fontWeight: '900', color: '#fff' },
    avatarInfo: { flex: 1 },
    avatarName: { fontSize: 18, fontWeight: '800', color: '#fff', marginBottom: 2 },
    avatarEmail: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginBottom: 10 },
    progressTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2, marginBottom: 4 },
    progressFill: { height: 4, backgroundColor: '#fff', borderRadius: 2 },
    progressLabel: { fontSize: 11, color: 'rgba(255,255,255,0.55)' },

    scrollContent: { padding: spacing.lg, paddingBottom: 60 },

    groupLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, marginTop: 20 },

    fieldWrap: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.surface, borderRadius: 14,
        borderWidth: 1.5, borderColor: colors.border,
        marginBottom: 10, overflow: 'hidden',
        ...elevation.sm,
    },
    fieldIcon: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center', marginLeft: 8, borderRadius: 10 },
    fieldInput: { flex: 1, backgroundColor: 'transparent', fontSize: 15 },

    chipRow: { flexDirection: 'row', gap: 8, paddingBottom: 4, marginBottom: 6 },
    chip: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
        borderWidth: 1.5, borderColor: colors.border,
        backgroundColor: colors.surface, ...elevation.sm,
    },
    chipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },

    saveWrap: { marginTop: 28, borderRadius: 16, overflow: 'hidden', ...elevation.md },
    saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18 },
    saveBtnText: { fontSize: 16, fontWeight: '800', color: '#fff', marginLeft: 10 },

    secureRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 16, gap: 6 },
    secureText: { fontSize: 12, color: colors.textMuted },

    snackbar: { backgroundColor: colors.successText, marginBottom: 20, borderRadius: 12 },
})