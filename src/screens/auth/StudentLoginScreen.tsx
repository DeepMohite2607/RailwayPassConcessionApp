import React, { useState, useEffect, useRef } from 'react'
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform, StatusBar, ScrollView, TouchableOpacity, Animated } from 'react-native'
import { Text, TextInput, Title, Snackbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { ToastAndroid } from 'react-native'
import * as Linking from 'expo-linking'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase, isSupabaseConfigured } from '../../services/supabase'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'

export default function StudentLoginScreen() {
    const navigation = useNavigation()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [isLogin, setIsLogin] = useState(true)
    const [showPassword, setShowPassword] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')
    const [visible, setVisible] = useState(false)

    const [fullName, setFullName] = useState('')
    const [rollNumber, setRollNumber] = useState('')
    const [department, setDepartment] = useState('')
    const [year, setYear] = useState('')
    const [homeAddress, setHomeAddress] = useState('')
    const [nearestStation, setNearestStation] = useState('')

    const fadeIn = useRef(new Animated.Value(0)).current
    const slideUp = useRef(new Animated.Value(40)).current

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeIn, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.spring(slideUp, { toValue: 0, friction: 8, useNativeDriver: true }),
        ]).start()
    }, [])

    async function handleAuth() {
        if (!isSupabaseConfigured) { Alert.alert('Configuration Missing', 'Please set your Supabase URL and Key.'); return }
        if (!email || !password) { Alert.alert('Error', 'Please enter both email and password.'); return }
        if (!isLogin && (!fullName || !rollNumber || !department || !year || !homeAddress || !nearestStation)) {
            Alert.alert('Error', 'Please fill in all fields.'); return
        }
        if (password.length < 6) { Alert.alert('Error', 'Password must be at least 6 characters.'); return }
        if (Platform.OS === 'web') {
            if (typeof window !== 'undefined') window.alert('Access Denied: Student portal is only available on Mobile app.')
            return
        }
        setLoading(true)
        try {
            if (isLogin) {
                const { data, error } = await supabase.auth.signInWithPassword({ email, password })
                if (error) { setErrorMsg(error.message); setVisible(true); if (Platform.OS === 'android') ToastAndroid.show(error.message, ToastAndroid.LONG) }
                else if (data?.user) {
                    const { data: profile } = await supabase.from('profiles').select('role').eq('id', data.user.id).single()
                    if (profile && profile.role === 'admin') { await supabase.auth.signOut(); Alert.alert('Admin Access', 'Administrators should use the Admin Portal on Web.') }
                    else Alert.alert('Success', 'Login Successful!')
                }
            } else {
                const emailRedirectTo = Linking.createURL('auth/callback')
                const { data, error } = await supabase.auth.signUp({
                    email, password,
                    options: {
                        emailRedirectTo,
                        data: { full_name: fullName, roll_number: rollNumber, department, year, home_address: homeAddress, nearest_station: nearestStation }
                    }
                })
                if (error) { setErrorMsg(error.message); setVisible(true); if (Platform.OS === 'android') ToastAndroid.show(error.message, ToastAndroid.LONG) }
                else if (data?.user) {
                    if (data.user.identities && data.user.identities.length === 0) Alert.alert('Email Already Registered', 'Try logging in instead.')
                    else Alert.alert('Success', 'Check your inbox for email verification!')
                }
            }
        } catch (e: any) {
            const msg = e.message || 'An unexpected error occurred'
            setErrorMsg(msg); setVisible(true)
            if (Platform.OS === 'android') ToastAndroid.show(msg, ToastAndroid.LONG)
        }
        setLoading(false)
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <View style={styles.blob1} />
            <View style={styles.blob2} />

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                    {/* Back */}
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <MaterialCommunityIcons name="arrow-left" size={22} color={colors.primary} />
                    </TouchableOpacity>

                    {/* Header */}
                    <Animated.View style={[styles.headerSection, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
                        <LinearGradient colors={gradients.header as [string, string, ...string[]]} style={styles.logoBox} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                            <MaterialCommunityIcons name="school" size={32} color="#FFFFFF" />
                        </LinearGradient>
                        <Title style={styles.heading}>Student Portal</Title>
                        <Text style={styles.subheading}>PVPPCOE&VA Railway Concession</Text>
                    </Animated.View>

                    {/* Form */}
                    <Animated.View style={[styles.formCard, { opacity: fadeIn }]}>
                        {/* Toggle */}
                        <View style={styles.toggle}>
                            <TouchableOpacity style={[styles.toggleBtn, isLogin && styles.toggleActive]} onPress={() => setIsLogin(true)} activeOpacity={0.7}>
                                <MaterialCommunityIcons name="login" size={15} color={isLogin ? '#fff' : colors.textMuted} />
                                <Text style={[styles.toggleText, isLogin && styles.toggleTextActive]}>Sign In</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.toggleBtn, !isLogin && styles.toggleActive]} onPress={() => setIsLogin(false)} activeOpacity={0.7}>
                                <MaterialCommunityIcons name="account-plus" size={15} color={!isLogin ? '#fff' : colors.textMuted} />
                                <Text style={[styles.toggleText, !isLogin && styles.toggleTextActive]}>Register</Text>
                            </TouchableOpacity>
                        </View>

                        {!isLogin && (
                            <>
                                <TextInput label="Full Name" value={fullName} onChangeText={setFullName} style={styles.input} mode="outlined" left={<TextInput.Icon icon="account" color={colors.textMuted} />} outlineColor={colors.border} activeOutlineColor={colors.primary} textColor={colors.textPrimary} theme={{ colors: { onSurfaceVariant: colors.textMuted } }} />
                                <View style={styles.row}>
                                    <TextInput label="ID Number" value={rollNumber} onChangeText={setRollNumber} style={[styles.input, { flex: 1, marginRight: 8 }]} mode="outlined" outlineColor={colors.border} activeOutlineColor={colors.primary} textColor={colors.textPrimary} theme={{ colors: { onSurfaceVariant: colors.textMuted } }} />
                                    <TextInput label="Year" value={year} onChangeText={setYear} style={[styles.input, { flex: 1 }]} mode="outlined" placeholder="e.g. 2nd" outlineColor={colors.border} activeOutlineColor={colors.primary} textColor={colors.textPrimary} theme={{ colors: { onSurfaceVariant: colors.textMuted } }} />
                                </View>
                                <TextInput label="Department" value={department} onChangeText={setDepartment} style={styles.input} mode="outlined" left={<TextInput.Icon icon="school" color={colors.textMuted} />} outlineColor={colors.border} activeOutlineColor={colors.primary} textColor={colors.textPrimary} theme={{ colors: { onSurfaceVariant: colors.textMuted } }} />
                                <TextInput label="Home Address" value={homeAddress} onChangeText={setHomeAddress} style={styles.input} mode="outlined" multiline numberOfLines={2} left={<TextInput.Icon icon="home" color={colors.textMuted} />} outlineColor={colors.border} activeOutlineColor={colors.primary} textColor={colors.textPrimary} theme={{ colors: { onSurfaceVariant: colors.textMuted } }} />
                                <TextInput label="Nearest Railway Station" value={nearestStation} onChangeText={setNearestStation} style={styles.input} mode="outlined" placeholder="e.g. Andheri" left={<TextInput.Icon icon="train" color={colors.textMuted} />} outlineColor={colors.border} activeOutlineColor={colors.primary} textColor={colors.textPrimary} theme={{ colors: { onSurfaceVariant: colors.textMuted } }} />
                            </>
                        )}

                        <TextInput label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" style={styles.input} mode="outlined" outlineColor={colors.border} activeOutlineColor={colors.primary} textColor={colors.textPrimary} left={<TextInput.Icon icon="email" color={colors.textMuted} />} theme={{ colors: { onSurfaceVariant: colors.textMuted } }} />
                        <TextInput label="Password" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} style={styles.input} mode="outlined" outlineColor={colors.border} activeOutlineColor={colors.primary} textColor={colors.textPrimary} left={<TextInput.Icon icon="lock" color={colors.textMuted} />} right={<TextInput.Icon icon={showPassword ? 'eye-off' : 'eye'} color={colors.textMuted} onPress={() => setShowPassword(!showPassword)} />} theme={{ colors: { onSurfaceVariant: colors.textMuted } }} />

                        <TouchableOpacity style={styles.submitBtn} onPress={handleAuth} disabled={loading} activeOpacity={0.85}>
                            <LinearGradient colors={gradients.accent as [string, string]} style={styles.submitGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                                {loading ? <Text style={styles.submitText}>Please wait...</Text> : (
                                    <View style={styles.submitInner}>
                                        <MaterialCommunityIcons name={isLogin ? 'login' : 'account-plus'} size={18} color="#fff" />
                                        <Text style={styles.submitText}>{isLogin ? 'Sign In' : 'Create Account'}</Text>
                                    </View>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>

            <Snackbar visible={visible} onDismiss={() => setVisible(false)} duration={4000} style={{ backgroundColor: colors.error }} action={{ label: 'OK', onPress: () => setVisible(false) }}>
                {errorMsg}
            </Snackbar>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1 },
    scroll: { paddingHorizontal: spacing.lg, paddingBottom: 40 },
    blob1: { position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(99,103,255,0.06)' },
    blob2: { position: 'absolute', bottom: 60, left: -80, width: 180, height: 180, borderRadius: 90, backgroundColor: 'rgba(255,219,253,0.12)' },

    backBtn: {
        marginTop: 56, width: 44, height: 44, borderRadius: 14,
        backgroundColor: 'rgba(99,103,255,0.08)', justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(99,103,255,0.12)', marginBottom: spacing.sm,
    },
    headerSection: { alignItems: 'center', paddingVertical: spacing.md },
    logoBox: {
        width: 70, height: 70, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.md,
        ...Platform.select({
            web: { boxShadow: '0 8px 28px rgba(99,103,255,0.25)' },
            default: { elevation: 10, shadowColor: colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 14 },
        }),
    },
    heading: { fontSize: 24, fontWeight: '800', color: colors.textPrimary, marginBottom: 2, letterSpacing: -0.5 },
    subheading: { fontSize: 13, color: colors.textSecondary, fontWeight: '500' },

    formCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xxl, padding: spacing.lg,
        marginTop: spacing.md, borderWidth: 1.5, borderColor: colors.border,
        ...Platform.select({
            web: { boxShadow: '0 6px 32px rgba(99,103,255,0.07)' },
            default: { elevation: 4, shadowColor: colors.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.07, shadowRadius: 20 },
        }),
    },
    toggle: {
        flexDirection: 'row', backgroundColor: colors.surfaceLight,
        borderRadius: borderRadius.lg, padding: 4, marginBottom: spacing.lg,
    },
    toggleBtn: {
        flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 10, borderRadius: borderRadius.md,
    },
    toggleActive: {
        backgroundColor: colors.primary,
        ...Platform.select({
            web: { boxShadow: '0 2px 8px rgba(99,103,255,0.25)' },
            default: { elevation: 3, shadowColor: colors.primary, shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
        }),
    },
    toggleText: { fontSize: 14, fontWeight: '600', color: colors.textMuted, marginLeft: 5 },
    toggleTextActive: { color: '#FFFFFF', fontWeight: '700' },

    input: { marginBottom: spacing.md, backgroundColor: colors.surfaceLight },
    row: { flexDirection: 'row' },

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
