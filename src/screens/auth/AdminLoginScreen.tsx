import React, { useState } from 'react'
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform, Dimensions, StatusBar, TouchableOpacity } from 'react-native'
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

                if (profile && profile.role !== 'admin') {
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
            <StatusBar barStyle="light-content" />
            <LinearGradient
                colors={[colors.primaryDark, colors.primary]}
                style={StyleSheet.absoluteFill}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.content}
            >
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={28} color={colors.textPrimary} />
                </TouchableOpacity>

                <View style={styles.logoSection}>
                    <View style={styles.logoContainer}>
                        <MaterialCommunityIcons name="shield-check" size={48} color={colors.primaryLight} />
                    </View>
                    <Title style={styles.appTitle}>PVPPCOE Admin</Title>
                    <Text style={styles.tagline}>College Administration Login</Text>
                </View>

                <View style={styles.formContainer}>
                    <View style={styles.formCard}>
                        <TextInput
                            label="Admin Email"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            style={styles.input}
                            mode="outlined"
                            outlineColor={colors.surfaceLight}
                            activeOutlineColor={colors.primaryLight}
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
                            outlineColor={colors.surfaceLight}
                            activeOutlineColor={colors.primaryLight}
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

                        <Button
                            mode="contained"
                            onPress={handleLogin}
                            loading={loading}
                            disabled={loading}
                            style={styles.primaryButton}
                            contentStyle={styles.buttonContent}
                            labelStyle={styles.buttonLabel}
                            buttonColor={colors.primaryLight}
                        >
                            Sign In to Portal
                        </Button>
                    </View>
                </View>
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
        backgroundColor: colors.primaryDark,
    },
    content: {
        flex: 1,
        paddingHorizontal: spacing.xl,
    },
    backButton: {
        marginTop: 60,
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    logoSection: {
        alignItems: 'center',
        paddingVertical: height * 0.05,
    },
    logoContainer: {
        width: 100,
        height: 100,
        borderRadius: borderRadius.xl,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(15, 52, 96, 0.2)',
        marginBottom: spacing.lg,
        borderWidth: 1,
        borderColor: colors.primaryLight,
    },
    appTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    tagline: {
        fontSize: 16,
        color: colors.textSecondary,
    },
    formContainer: {
        flex: 1,
    },
    formCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
        ...Platform.select({
            web: {
                boxShadow: '0 10px 20px rgba(0,0,0,0.3)',
            },
            default: {
                elevation: 10,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.3,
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
    },
    buttonContent: {
        paddingVertical: spacing.sm,
    },
    buttonLabel: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    snackbar: {
        marginBottom: spacing.lg,
    },
})
