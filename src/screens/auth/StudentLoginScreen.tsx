import React, { useState, useEffect, useRef } from 'react'
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform, Dimensions, StatusBar, ScrollView, TouchableOpacity, Animated } from 'react-native'
import { Text, TextInput, Button, Title, Snackbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { ToastAndroid } from 'react-native'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase, isSupabaseConfigured } from '../../services/supabase'
import { colors, spacing, borderRadius } from '../../constants/theme'

const { width, height } = Dimensions.get('window')

export default function StudentLoginScreen() {
    const navigation = useNavigation()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [isLogin, setIsLogin] = useState(true)
    const [showPassword, setShowPassword] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')
    const [visible, setVisible] = useState(false)

    // Extra signup fields
    const [fullName, setFullName] = useState('')
    const [rollNumber, setRollNumber] = useState('')
    const [department, setDepartment] = useState('')
    const [year, setYear] = useState('')
    const [homeAddress, setHomeAddress] = useState('')
    const [nearestStation, setNearestStation] = useState('')

    // Animations
    const fadeIn = useRef(new Animated.Value(0)).current
    const slideUp = useRef(new Animated.Value(40)).current
    const cardScale = useRef(new Animated.Value(0.95)).current

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeIn, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.spring(slideUp, { toValue: 0, friction: 8, useNativeDriver: true }),
            Animated.spring(cardScale, { toValue: 1, friction: 8, useNativeDriver: true }),
        ]).start()
    }, [])

    async function handleAuth() {
        if (!isSupabaseConfigured) {
            Alert.alert('Configuration Missing', 'Please set your Supabase URL and Key in the .env file.')
            return
        }
        if (!email || !password) {
            Alert.alert('Error', 'Please enter both email and password.')
            return
        }
        if (!isLogin && (!fullName || !rollNumber || !department || !year || !homeAddress || !nearestStation)) {
            Alert.alert('Error', 'Please fill in all personal details for registration.')
            return
        }
        if (password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters.')
            return
        }
        setLoading(true)

        try {
            if (isLogin) {
                const { data, error } = await supabase.auth.signInWithPassword({ email, password })
                if (error) {
                    const msg = error.message
                    setErrorMsg(msg)
                    setVisible(true)
                    if (Platform.OS === 'android') {
                        ToastAndroid.show(msg, ToastAndroid.LONG)
                    }
                } else if (data?.user) {
                    const { data: profile } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', data.user.id)
                        .single()

                    if (profile && profile.role === 'admin') {
                        await supabase.auth.signOut()
                        Alert.alert('Admin Access', 'Administrators should use the Admin Portal.')
                    } else {
                        Alert.alert('Success', 'Login Successful!')
                    }
                }
            } else {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            full_name: fullName,
                            roll_number: rollNumber,
                            department: department,
                            year: year,
                            home_address: homeAddress,
                            nearest_station: nearestStation
                        }
                    }
                })
                if (error) {
                    const msg = error.message
                    setErrorMsg(msg)
                    setVisible(true)
                    if (Platform.OS === 'android') {
                        ToastAndroid.show(msg, ToastAndroid.LONG)
                    }
                } else if (data?.user) {
                    if (data.user.identities && data.user.identities.length === 0) {
                        Alert.alert('Email Already Registered', 'This email is already registered. Try logging in instead.')
                    } else {
                        Alert.alert('Success', 'Check your inbox for email verification!')
                    }
                }
            }
        } catch (e: any) {
            console.error('Auth error:', e)
            const msg = e.message || 'An unexpected error occurred'
            setErrorMsg(msg)
            setVisible(true)
            if (Platform.OS === 'android') {
                ToastAndroid.show(msg, ToastAndroid.LONG)
            }
        }
        setLoading(false)
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Decorative background */}
            <View style={styles.bgCircle1} />
            <View style={styles.bgCircle2} />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.content}
            >
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <View style={styles.backCircle}>
                        <MaterialCommunityIcons name="arrow-left" size={22} color={colors.accent} />
                    </View>
                </TouchableOpacity>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 40 }}
                >
                    <Animated.View style={[styles.logoSection, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
                        <LinearGradient
                            colors={[colors.primary, colors.primaryDark]}
                            style={styles.logoContainer}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        >
                            <MaterialCommunityIcons name="school" size={40} color="#FFFFFF" />
                        </LinearGradient>
                        <Title style={styles.appTitle}>PVPPCOE&VA</Title>
                        <Text style={styles.tagline}>Railway Concession Portal</Text>
                    </Animated.View>

                    <Animated.View style={[styles.formContainer, { opacity: fadeIn, transform: [{ scale: cardScale }] }]}>
                        <View style={styles.formCard}>
                            <Text style={styles.formTitle}>{isLogin ? 'Student Login' : 'Create Account'}</Text>
                            <Text style={styles.formSubtitle}>
                                {isLogin ? 'Sign in to access your dashboard' : 'Register for railway concessions'}
                            </Text>

                            {!isLogin && (
                                <>
                                    <TextInput
                                        label="Full Name"
                                        value={fullName}
                                        onChangeText={setFullName}
                                        style={styles.input}
                                        mode="outlined"
                                        left={<TextInput.Icon icon="account" color={colors.textMuted} />}
                                        outlineColor={colors.purpleBorder}
                                        activeOutlineColor={colors.accent}
                                        textColor={colors.textPrimary}
                                        theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                                    />
                                    <View style={styles.row}>
                                        <TextInput
                                            label="ID Number"
                                            value={rollNumber}
                                            onChangeText={setRollNumber}
                                            style={[styles.input, { flex: 1, marginRight: 8 }]}
                                            mode="outlined"
                                            outlineColor={colors.purpleBorder}
                                            activeOutlineColor={colors.accent}
                                            textColor={colors.textPrimary}
                                            theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                                        />
                                        <TextInput
                                            label="Year"
                                            value={year}
                                            onChangeText={setYear}
                                            style={[styles.input, { flex: 1 }]}
                                            mode="outlined"
                                            placeholder="e.g. 2nd"
                                            outlineColor={colors.purpleBorder}
                                            activeOutlineColor={colors.accent}
                                            textColor={colors.textPrimary}
                                            theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                                        />
                                    </View>
                                    <TextInput
                                        label="Department"
                                        value={department}
                                        onChangeText={setDepartment}
                                        style={styles.input}
                                        mode="outlined"
                                        left={<TextInput.Icon icon="school" color={colors.textMuted} />}
                                        outlineColor={colors.purpleBorder}
                                        activeOutlineColor={colors.accent}
                                        textColor={colors.textPrimary}
                                        theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                                    />
                                    <TextInput
                                        label="Home Address"
                                        value={homeAddress}
                                        onChangeText={setHomeAddress}
                                        style={styles.input}
                                        mode="outlined"
                                        multiline
                                        numberOfLines={2}
                                        left={<TextInput.Icon icon="home" color={colors.textMuted} />}
                                        outlineColor={colors.purpleBorder}
                                        activeOutlineColor={colors.accent}
                                        textColor={colors.textPrimary}
                                        theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                                    />
                                    <TextInput
                                        label="Nearest Railway Station"
                                        value={nearestStation}
                                        onChangeText={setNearestStation}
                                        style={styles.input}
                                        mode="outlined"
                                        placeholder="e.g. Andheri, Borivali"
                                        left={<TextInput.Icon icon="train" color={colors.textMuted} />}
                                        outlineColor={colors.purpleBorder}
                                        activeOutlineColor={colors.accent}
                                        textColor={colors.textPrimary}
                                        theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                                    />
                                </>
                            )}

                            <TextInput
                                label="Email"
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                                style={styles.input}
                                mode="outlined"
                                outlineColor={colors.purpleBorder}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                                left={<TextInput.Icon icon="email" color={colors.textMuted} />}
                                theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                            />
                            <TextInput
                                label="Password"
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                style={styles.input}
                                mode="outlined"
                                outlineColor={colors.purpleBorder}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                                left={<TextInput.Icon icon="lock" color={colors.textMuted} />}
                                right={
                                    <TextInput.Icon
                                        icon={showPassword ? "eye-off" : "eye"}
                                        color={colors.textMuted}
                                        onPress={() => setShowPassword(!showPassword)}
                                    />
                                }
                                theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                            />

                            <TouchableOpacity
                                style={styles.primaryButton}
                                onPress={handleAuth}
                                disabled={loading}
                                activeOpacity={0.8}
                            >
                                <LinearGradient
                                    colors={[colors.primary, colors.primaryDark]}
                                    style={styles.buttonGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                >
                                    <Text style={styles.buttonLabel}>
                                        {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>

                            <View style={styles.divider}>
                                <View style={styles.dividerLine} />
                                <Text style={styles.dividerText}>OR</Text>
                                <View style={styles.dividerLine} />
                            </View>

                            <TouchableOpacity
                                style={styles.secondaryButton}
                                onPress={() => setIsLogin(!isLogin)}
                                activeOpacity={0.7}
                            >
                                <Text style={styles.secondaryButtonLabel}>
                                    {isLogin ? 'Create New Account' : 'Already have an account?'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </Animated.View>
                </ScrollView>
            </KeyboardAvoidingView>

            <Snackbar
                visible={visible}
                onDismiss={() => setVisible(false)}
                duration={4000}
                style={[styles.snackbar, { backgroundColor: colors.error }]}
                action={{
                    label: 'Dismiss',
                    onPress: () => setVisible(false),
                }}
            >
                {errorMsg}
            </Snackbar>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        ...Platform.select({
            web: { height: '100vh' as any, overflow: 'hidden' as any },
            default: {},
        }),
    },
    bgCircle1: {
        position: 'absolute',
        top: -60,
        right: -60,
        width: 200,
        height: 200,
        borderRadius: 100,
        backgroundColor: 'rgba(124, 58, 237, 0.06)',
    },
    bgCircle2: {
        position: 'absolute',
        bottom: 100,
        left: -80,
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: 'rgba(139, 92, 246, 0.05)',
    },
    content: {
        flex: 1,
        paddingHorizontal: spacing.lg,
        ...Platform.select({
            web: { overflow: 'auto' as any },
            default: {},
        }),
    },
    backButton: {
        marginTop: 60,
        marginBottom: spacing.md,
        width: 44,
        height: 44,
    },
    backCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.purpleTint,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    logoSection: {
        alignItems: 'center',
        paddingVertical: spacing.lg,
    },
    logoContainer: {
        width: 76,
        height: 76,
        borderRadius: borderRadius.xl,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
        ...Platform.select({
            web: {
                boxShadow: '0 8px 24px rgba(124, 58, 237, 0.3)',
            },
            default: {
                elevation: 10,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 16,
            }
        }),
    },
    appTitle: {
        fontSize: 26,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    tagline: {
        fontSize: 14,
        color: colors.accent,
        fontWeight: '500',
    },
    formContainer: {
        flex: 1,
    },
    formCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
        ...Platform.select({
            web: {
                boxShadow: '0 8px 32px rgba(124, 58, 237, 0.08)',
            },
            default: {
                elevation: 8,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.1,
                shadowRadius: 20,
            }
        })
    },
    formTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.textPrimary,
        textAlign: 'center',
        marginBottom: spacing.xs,
    },
    formSubtitle: {
        fontSize: 13,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.lg,
    },
    input: {
        marginBottom: spacing.md,
        backgroundColor: colors.surfaceLight,
    },
    row: {
        flexDirection: 'row',
    },
    primaryButton: {
        marginTop: spacing.md,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        ...Platform.select({
            web: {
                boxShadow: '0 4px 16px rgba(124, 58, 237, 0.3)',
            },
            default: {
                elevation: 6,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
            }
        }),
    },
    buttonGradient: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    buttonLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: spacing.lg,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: colors.purpleBorder,
    },
    dividerText: {
        marginHorizontal: spacing.md,
        color: colors.textMuted,
        fontSize: 12,
        fontWeight: '600',
    },
    secondaryButton: {
        borderRadius: borderRadius.md,
        borderColor: colors.accent,
        borderWidth: 1.5,
        paddingVertical: 14,
        alignItems: 'center',
    },
    secondaryButtonLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.accent,
    },
    snackbar: {
        marginBottom: spacing.lg,
    },
})
