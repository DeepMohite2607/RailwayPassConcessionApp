import React, { useState, useEffect, useRef } from 'react'
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform, Dimensions, StatusBar, TouchableOpacity, Animated } from 'react-native'
import { Text, TextInput, Button, Title, Snackbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { ToastAndroid } from 'react-native'
import { supabase, isSupabaseConfigured } from '../../services/supabase'
import { colors, spacing, borderRadius } from '../../constants/theme'
import { useAuthStore } from '../../context/useAuthStore'

const { width, height } = Dimensions.get('window')

export default function AdminLoginScreen() {
    const navigation = useNavigation()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [errorMsg, setErrorMsg] = useState('')
    const [visible, setVisible] = useState(false)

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

    async function handleLogin() {
        if (!isSupabaseConfigured) {
            Alert.alert('Configuration Missing', 'Please set your Supabase URL and Key in the .env file.')
            return
        }
        if (!email || !password) {
            Alert.alert('Error', 'Please enter both email and password.')
            return
        }
        setLoading(true)

        try {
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

                if (!profile || profile.role !== 'admin') {
                    await supabase.auth.signOut()
                    Alert.alert('Access Denied', 'This portal is for administrators only.')
                } else {
                    Alert.alert('Success', 'Login Successful!')
                }
            }
        } catch (e: any) {
            const msg = e.message || 'An unexpected error occurred'
            setErrorMsg(msg)
            setVisible(true)
            if (Platform.OS === 'android') {
                ToastAndroid.show(msg, ToastAndroid.LONG)
            }
        } finally {
            setLoading(false)
        }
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
                        <MaterialCommunityIcons name="arrow-left" size={22} color={colors.primaryDark} />
                    </View>
                </TouchableOpacity>

                <Animated.View style={[styles.logoSection, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
                    <LinearGradient
                        colors={[colors.primaryDark, '#2D1066']}
                        style={styles.logoContainer}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <MaterialCommunityIcons name="shield-check" size={44} color="#FFFFFF" />
                    </LinearGradient>
                    <Title style={styles.appTitle}>PVPPCOE&VA Admin</Title>
                    <Text style={styles.tagline}>College Administration Login</Text>
                </Animated.View>

                <Animated.View style={[styles.formContainer, { opacity: fadeIn, transform: [{ scale: cardScale }] }]}>
                    <View style={styles.formCard}>
                        <TextInput
                            label="Admin Email"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            style={styles.input}
                            mode="outlined"
                            outlineColor={colors.purpleBorder}
                            activeOutlineColor={colors.primaryDark}
                            textColor={colors.textPrimary}
                            left={<TextInput.Icon icon="account-tie" color={colors.textMuted} />}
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
                            activeOutlineColor={colors.primaryDark}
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
                            onPress={handleLogin}
                            disabled={loading}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={[colors.primaryDark, '#2D1066']}
                                style={styles.buttonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <Text style={styles.buttonLabel}>
                                    {loading ? 'Signing in...' : 'Sign In to Portal'}
                                </Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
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
    },
    bgCircle1: {
        position: 'absolute',
        top: -80,
        right: -60,
        width: 220,
        height: 220,
        borderRadius: 110,
        backgroundColor: 'rgba(74, 26, 138, 0.06)',
    },
    bgCircle2: {
        position: 'absolute',
        bottom: 80,
        left: -60,
        width: 160,
        height: 160,
        borderRadius: 80,
        backgroundColor: 'rgba(74, 26, 138, 0.04)',
    },
    content: {
        flex: 1,
        paddingHorizontal: spacing.xl,
    },
    backButton: {
        marginTop: 60,
        width: 44,
        height: 44,
    },
    backCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(74, 26, 138, 0.08)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(74, 26, 138, 0.15)',
    },
    logoSection: {
        alignItems: 'center',
        paddingVertical: height * 0.05,
    },
    logoContainer: {
        width: 90,
        height: 90,
        borderRadius: borderRadius.xl,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.lg,
        ...Platform.select({
            web: {
                boxShadow: '0 8px 24px rgba(74, 26, 138, 0.3)',
            },
            default: {
                elevation: 12,
                shadowColor: colors.primaryDark,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 16,
            }
        }),
    },
    appTitle: {
        fontSize: 30,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    tagline: {
        fontSize: 15,
        color: colors.textSecondary,
    },
    formContainer: {
        flex: 1,
    },
    formCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        borderWidth: 1,
        borderColor: 'rgba(74, 26, 138, 0.12)',
        ...Platform.select({
            web: {
                boxShadow: '0 8px 32px rgba(74, 26, 138, 0.08)',
            },
            default: {
                elevation: 8,
                shadowColor: colors.primaryDark,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.1,
                shadowRadius: 20,
            }
        })
    },
    input: {
        marginBottom: spacing.md,
        backgroundColor: colors.surfaceLight,
    },
    primaryButton: {
        marginTop: spacing.md,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        ...Platform.select({
            web: {
                boxShadow: '0 4px 16px rgba(74, 26, 138, 0.3)',
            },
            default: {
                elevation: 6,
                shadowColor: colors.primaryDark,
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
    snackbar: {
        marginBottom: spacing.lg,
    },
})
