import React, { useState } from 'react'
import { View, StyleSheet, Alert, KeyboardAvoidingView, Platform, Dimensions, StatusBar, ScrollView, TouchableOpacity } from 'react-native'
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

    async function handleAuth() {
        if (!isSupabaseConfigured) {
            Alert.alert('Configuration Missing', 'Please set your Supabase URL and Key in the .env file.')
            return
        }
        if (!email || !password) {
            Alert.alert('Error', 'Please enter both email and password.')
            return
        }
        if (!isLogin && (!fullName || !rollNumber || !department || !year || !homeAddress)) {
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
                            home_address: homeAddress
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

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 40 }}
                >
                    <View style={styles.logoSection}>
                        <View style={styles.logoContainer}>
                            <MaterialCommunityIcons name="school" size={48} color={colors.accent} />
                        </View>
                        <Title style={styles.appTitle}>PVPPCOE Student</Title>
                        <Text style={styles.tagline}>Railway Concession Portal</Text>
                    </View>

                    <View style={styles.formContainer}>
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
                                        theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                                    />
                                    <View style={styles.row}>
                                        <TextInput
                                            label="ID Number"
                                            value={rollNumber}
                                            onChangeText={setRollNumber}
                                            style={[styles.input, { flex: 1, marginRight: 8 }]}
                                            mode="outlined"
                                            theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                                        />
                                        <TextInput
                                            label="Year"
                                            value={year}
                                            onChangeText={setYear}
                                            style={[styles.input, { flex: 1 }]}
                                            mode="outlined"
                                            placeholder="e.g. 2nd"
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
                                outlineColor={colors.surfaceLight}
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
                                outlineColor={colors.surfaceLight}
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

                            <Button
                                mode="contained"
                                onPress={handleAuth}
                                loading={loading}
                                disabled={loading}
                                style={styles.primaryButton}
                                contentStyle={styles.buttonContent}
                                labelStyle={styles.buttonLabel}
                                buttonColor={colors.accent}
                            >
                                {isLogin ? 'Sign In' : 'Sign Up'}
                            </Button>

                            <View style={styles.divider}>
                                <View style={styles.dividerLine} />
                                <Text style={styles.dividerText}>OR</Text>
                                <View style={styles.dividerLine} />
                            </View>

                            <Button
                                mode="outlined"
                                onPress={() => {
                                    setIsLogin(!isLogin)
                                }}
                                style={styles.secondaryButton}
                                contentStyle={styles.buttonContent}
                                labelStyle={styles.secondaryButtonLabel}
                                textColor={colors.accent}
                            >
                                {isLogin ? 'Create New Account' : 'Already have an account?'}
                            </Button>
                        </View>
                    </View>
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
        backgroundColor: colors.primaryDark,
    },
    content: {
        flex: 1,
        paddingHorizontal: spacing.lg,
    },
    backButton: {
        marginTop: 60,
        marginBottom: spacing.md,
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    logoSection: {
        alignItems: 'center',
        paddingVertical: spacing.lg,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: borderRadius.xl,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(233, 69, 96, 0.1)',
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.accent,
    },
    appTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    tagline: {
        fontSize: 14,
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
    },
    buttonContent: {
        paddingVertical: spacing.sm,
    },
    buttonLabel: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: spacing.lg,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: colors.surfaceLight,
    },
    dividerText: {
        marginHorizontal: spacing.md,
        color: colors.textMuted,
        fontSize: 12,
    },
    secondaryButton: {
        borderRadius: borderRadius.md,
        borderColor: colors.accent,
    },
    secondaryButtonLabel: {
        fontSize: 14,
    },
    snackbar: {
        marginBottom: spacing.lg,
    },
})
