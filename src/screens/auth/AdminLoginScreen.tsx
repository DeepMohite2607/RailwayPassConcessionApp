import React, { useState, useEffect, useRef } from 'react'
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform, Dimensions, StatusBar, TouchableOpacity, Animated } from 'react-native'
import { Text, TextInput, Title, Snackbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase, isSupabaseConfigured } from '../../services/supabase'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'
import { useAuthStore } from '../../context/useAuthStore'

const { height } = Dimensions.get('window')

export default function AdminLoginScreen() {
    const navigation = useNavigation()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')
    const [visible, setVisible] = useState(false)

    const fadeIn = useRef(new Animated.Value(0)).current
    const slideUp = useRef(new Animated.Value(40)).current

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.spring(slideUp, { toValue: 0, friction: 8, useNativeDriver: true }),
        ]).start()
    }, [])

    async function handleLogin() {
        if (!isSupabaseConfigured) { Alert.alert('Configuration Missing', 'Set Supabase URL and Key.'); return }
        if (!email || !password) { Alert.alert('Error', 'Enter both email and password.'); return }
        if (Platform.OS !== 'web') { Alert.alert('Access Denied', 'Admin portal is only on Web.'); return }
        setLoading(true)
        try {
            const { data, error } = await supabase.auth.signInWithPassword({ email, password })
            if (error) { setErrorMsg(error.message); setVisible(true) }
            else if (data?.user) {
                const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
                if (!profile || profile.role !== 'admin') { await supabase.auth.signOut(); Alert.alert('Access Denied', 'Administrators only.') }
                else Alert.alert('Success', 'Login Successful!')
            }
        } catch (e: any) { setErrorMsg(e.message || 'Unexpected error'); setVisible(true) }
        finally { setLoading(false) }
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.blob1} />
            <View style={styles.blob2} />

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <MaterialCommunityIcons name="arrow-left" size={22} color={colors.primary} />
                </TouchableOpacity>

                <Animated.View style={[styles.center, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
                    <LinearGradient colors={gradients.header as [string, string, ...string[]]} style={styles.logoBox} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                        <MaterialCommunityIcons name="shield-check" size={36} color="#fff" />
                    </LinearGradient>
                    <Title style={styles.heading}>Admin Portal</Title>
                    <Text style={styles.sub}>College Administration Login</Text>
                </Animated.View>

                <Animated.View style={[styles.formCard, { opacity: fadeIn }]}>
                    <View style={styles.formHeader}>
                        <MaterialCommunityIcons name="lock-outline" size={18} color={colors.primary} />
                        <Text style={styles.formTitle}>Secure Login</Text>
                    </View>

                    <TextInput label="Admin Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={styles.input} mode="outlined" outlineColor={colors.border} activeOutlineColor={colors.primary} textColor={colors.textPrimary} left={<TextInput.Icon icon="account-tie" color={colors.textMuted} />} theme={{ colors: { onSurfaceVariant: colors.textMuted } }} />
                    <TextInput label="Password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} style={styles.input} mode="outlined" outlineColor={colors.border} activeOutlineColor={colors.primary} textColor={colors.textPrimary} left={<TextInput.Icon icon="lock" color={colors.textMuted} />} right={<TextInput.Icon icon={showPassword ? 'eye-off' : 'eye'} color={colors.textMuted} onPress={() => setShowPassword(!showPassword)} />} theme={{ colors: { onSurfaceVariant: colors.textMuted } }} />

                    <TouchableOpacity style={styles.submitBtn} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
                        <LinearGradient colors={gradients.accent as [string, string]} style={styles.submitGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                            <View style={styles.submitInner}>
                                <MaterialCommunityIcons name="login" size={18} color="#fff" />
                                <Text style={styles.submitText}>{loading ? 'Signing in...' : 'Sign In to Portal'}</Text>
                            </View>
                        </LinearGradient>
                    </TouchableOpacity>
                </Animated.View>
            </KeyboardAvoidingView>

            <Snackbar visible={visible} onDismiss={() => setVisible(false)} duration={4000} style={{ backgroundColor: colors.error }} action={{ label: 'OK', onPress: () => setVisible(false) }}>
                {errorMsg}
            </Snackbar>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1, paddingHorizontal: spacing.xl },
    blob1: { position: 'absolute', top: -60, right: -40, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(99,103,255,0.06)' },
    blob2: { position: 'absolute', bottom: 80, left: -60, width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(255,219,253,0.12)' },

    backBtn: {
        marginTop: 56, width: 44, height: 44, borderRadius: 14,
        backgroundColor: 'rgba(99,103,255,0.08)', justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(99,103,255,0.12)',
    },
    center: { alignItems: 'center', paddingVertical: height * 0.04 },
    logoBox: {
        width: 80, height: 80, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.lg,
        ...Platform.select({
            web: { boxShadow: '0 10px 30px rgba(99,103,255,0.25)' },
            default: { elevation: 10, shadowColor: colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16 },
        }),
    },
    heading: { fontSize: 26, fontWeight: '800', color: colors.textPrimary, marginBottom: 2, letterSpacing: -0.5 },
    sub: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },

    formCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xxl, padding: spacing.lg,
        borderWidth: 1.5, borderColor: colors.border,
        ...Platform.select({
            web: { boxShadow: '0 6px 32px rgba(99,103,255,0.07)' },
            default: { elevation: 4, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 20 },
        }),
    },
    formHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
    formTitle: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginLeft: 8 },
    input: { marginBottom: spacing.md, backgroundColor: colors.surfaceLight },

    submitBtn: {
        marginTop: spacing.md, borderRadius: borderRadius.lg, overflow: 'hidden',
        ...Platform.select({
            web: { boxShadow: '0 6px 20px rgba(99,103,255,0.30)' },
            default: { elevation: 6, shadowColor: colors.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.30, shadowRadius: 14 },
        }),
    },
    submitGrad: { paddingVertical: 16, alignItems: 'center' },
    submitInner: { flexDirection: 'row', alignItems: 'center' },
    submitText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF', marginLeft: 8 },
})
