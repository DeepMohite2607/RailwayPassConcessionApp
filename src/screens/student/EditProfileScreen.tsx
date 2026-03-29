import React, { useState, useRef, useEffect } from 'react'
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, KeyboardAvoidingView, Platform, Animated } from 'react-native'
import { Text, TextInput, Snackbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { supabase } from '../../services/supabase'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, borderRadius } from '../../constants/theme'
import { LinearGradient } from 'expo-linear-gradient'

export default function EditProfileScreen() {
    const navigation = useNavigation()
    const { profile, user, refreshProfile } = useAuthStore()
    const [loading, setLoading] = useState(false)
    const [toastVisible, setToastVisible] = useState(false)

    const [fullName, setFullName] = useState(profile?.full_name || '')
    const [rollNumber, setRollNumber] = useState(profile?.roll_number || '')
    const [department, setDepartment] = useState(profile?.department || '')
    const [year, setYear] = useState(profile?.year || '')
    const [homeAddress, setHomeAddress] = useState(profile?.home_address || '')
    const [nearestStation, setNearestStation] = useState(profile?.nearest_station || '')

    const headerFade = useRef(new Animated.Value(0)).current
    const headerSlide = useRef(new Animated.Value(-30)).current
    const formFade = useRef(new Animated.Value(0)).current
    const formSlide = useRef(new Animated.Value(40)).current

    useEffect(() => {
        Animated.stagger(200, [
            Animated.parallel([
                Animated.timing(headerFade, { toValue: 1, duration: 600, useNativeDriver: true }),
                Animated.spring(headerSlide, { toValue: 0, friction: 8, useNativeDriver: true }),
            ]),
            Animated.parallel([
                Animated.timing(formFade, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.spring(formSlide, { toValue: 0, friction: 7, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])

    async function handleUpdate() {
        if (!fullName || !rollNumber || !department || !year || !homeAddress) {
            Alert.alert('Error', 'Please fill in all required fields')
            return
        }

        setLoading(true)
        try {
            const updateData: any = {
                full_name: fullName,
                roll_number: rollNumber,
                department: department,
                year: year,
                home_address: homeAddress,
            }

            // Only include nearest_station if the user has entered a value
            if (nearestStation) {
                updateData.nearest_station = nearestStation
            }

            const { error } = await supabase
                .from('profiles')
                .update(updateData)
                .eq('id', user?.id)

            if (error) {
                console.error('Profile update error:', error)
                // If the error is about nearest_station column not existing, 
                // retry without it
                if (error.message?.includes('nearest_station')) {
                    console.log('Retrying without nearest_station...')
                    delete updateData.nearest_station
                    const { error: retryError } = await supabase
                        .from('profiles')
                        .update(updateData)
                        .eq('id', user?.id)
                    if (retryError) throw retryError
                } else {
                    throw error
                }
            }
            await refreshProfile()
            setToastVisible(true)
            setTimeout(() => navigation.goBack(), 1500)
        } catch (e: any) {
            console.error('Update failed:', e)
            Alert.alert('Update Failed', e.message || 'An unexpected error occurred')
        } finally {
            setLoading(false)
        }
    }

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2) || 'U'
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.headerWrap}>
                <LinearGradient
                    colors={[colors.primary, colors.primaryDark, '#2D1066']}
                    style={styles.header}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                >
                    <View style={styles.headerDecor1} />
                    <View style={styles.headerDecor2} />

                    <Animated.View style={{ opacity: headerFade, transform: [{ translateY: headerSlide }] }}>
                        <View style={styles.headerRow}>
                            <TouchableOpacity onPress={() => navigation.goBack()}>
                                <View style={styles.backCircle}>
                                    <MaterialCommunityIcons name="arrow-left" size={20} color="#FFFFFF" />
                                </View>
                            </TouchableOpacity>
                            <View style={styles.headerCenter}>
                                <Text style={styles.headerTitle}>Edit Profile</Text>
                                <Text style={styles.headerSubtitle}>Update your information</Text>
                            </View>
                            <View style={{ width: 40 }} />
                        </View>

                        {/* Avatar */}
                        <View style={styles.avatarRow}>
                            <LinearGradient
                                colors={[colors.accent, colors.primaryLight]}
                                style={styles.avatar}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Text style={styles.avatarText}>{getInitials(fullName)}</Text>
                            </LinearGradient>
                            <Text style={styles.emailText}>{user?.email}</Text>
                        </View>
                    </Animated.View>
                </LinearGradient>
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <Animated.View style={{ flex: 1, opacity: formFade, transform: [{ translateY: formSlide }] }}>
                    <ScrollView
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        style={styles.content}
                    >
                        {/* Form Fields */}
                        <View style={styles.formCard}>
                            <View style={styles.fieldHeader}>
                                <MaterialCommunityIcons name="account" size={18} color={colors.accent} />
                                <Text style={styles.fieldHeaderText}>Personal Details</Text>
                            </View>

                            <TextInput
                                label="Full Name"
                                value={fullName}
                                onChangeText={setFullName}
                                mode="outlined"
                                style={styles.input}
                                outlineColor={colors.purpleBorder}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                                left={<TextInput.Icon icon="account" color={colors.textMuted} />}
                                theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                            />
                            <View style={styles.row}>
                                <TextInput
                                    label="ID Number"
                                    value={rollNumber}
                                    onChangeText={setRollNumber}
                                    mode="outlined"
                                    style={[styles.input, { flex: 1, marginRight: 8 }]}
                                    outlineColor={colors.purpleBorder}
                                    activeOutlineColor={colors.accent}
                                    textColor={colors.textPrimary}
                                    theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                                />
                                <TextInput
                                    label="Year"
                                    value={year}
                                    onChangeText={setYear}
                                    mode="outlined"
                                    style={[styles.input, { flex: 1 }]}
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
                                mode="outlined"
                                style={styles.input}
                                outlineColor={colors.purpleBorder}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                                left={<TextInput.Icon icon="school" color={colors.textMuted} />}
                                theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                            />
                            <TextInput
                                label="Home Address"
                                value={homeAddress}
                                onChangeText={setHomeAddress}
                                mode="outlined"
                                multiline
                                numberOfLines={3}
                                style={styles.input}
                                outlineColor={colors.purpleBorder}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                                left={<TextInput.Icon icon="home" color={colors.textMuted} />}
                                theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                            />
                        </View>

                        <View style={styles.formCard}>
                            <View style={styles.fieldHeader}>
                                <MaterialCommunityIcons name="train" size={18} color={colors.accent} />
                                <Text style={styles.fieldHeaderText}>Railway Details</Text>
                            </View>
                            <TextInput
                                label="Nearest Railway Station"
                                value={nearestStation}
                                onChangeText={setNearestStation}
                                mode="outlined"
                                placeholder="e.g. Andheri, Borivali, Dadar"
                                style={styles.input}
                                outlineColor={colors.purpleBorder}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                                left={<TextInput.Icon icon="map-marker" color={colors.textMuted} />}
                                theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                            />
                        </View>

                        {/* Save Button */}
                        <TouchableOpacity
                            onPress={handleUpdate}
                            disabled={loading}
                            activeOpacity={0.85}
                            style={styles.submitWrap}
                        >
                            <LinearGradient
                                colors={loading ? [colors.textMuted, colors.textMuted] : [colors.accent, colors.primaryDark]}
                                style={styles.submitButton}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                {loading ? (
                                    <Text style={styles.submitText}>Saving...</Text>
                                ) : (
                                    <>
                                        <MaterialCommunityIcons name="content-save-check" size={20} color="#fff" />
                                        <Text style={styles.submitText}>Save Changes</Text>
                                    </>
                                )}
                            </LinearGradient>
                        </TouchableOpacity>
                    </ScrollView>
                </Animated.View>
            </KeyboardAvoidingView>

            <Snackbar
                visible={toastVisible}
                onDismiss={() => setToastVisible(false)}
                duration={2000}
                style={styles.snackbar}
            >
                Profile updated successfully!
            </Snackbar>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1, backgroundColor: colors.background,
        ...Platform.select({
            web: { height: '100vh' as any, overflow: 'hidden' as any },
            default: {},
        }),
    },

    // Header
    headerWrap: { flexShrink: 0 },
    header: {
        paddingTop: Platform.OS === 'web' ? 24 : 56,
        paddingHorizontal: spacing.lg, paddingBottom: spacing.lg,
        borderBottomLeftRadius: borderRadius.xxxl,
        borderBottomRightRadius: borderRadius.xxxl,
        overflow: 'hidden',
    },
    headerDecor1: {
        position: 'absolute', top: -40, right: -30,
        width: 160, height: 160, borderRadius: 80,
        backgroundColor: 'rgba(255,255,255,0.06)',
    },
    headerDecor2: {
        position: 'absolute', bottom: 20, left: -40,
        width: 120, height: 120, borderRadius: 60,
        backgroundColor: 'rgba(255,255,255,0.04)',
    },
    headerRow: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', marginBottom: spacing.lg,
    },
    backCircle: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.12)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
    },
    headerCenter: { alignItems: 'center' },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5 },
    headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 },

    avatarRow: { alignItems: 'center' },
    avatar: {
        width: 72, height: 72, borderRadius: 24,
        justifyContent: 'center', alignItems: 'center',
        marginBottom: spacing.sm,
        borderWidth: 3, borderColor: 'rgba(255,255,255,0.2)',
    },
    avatarText: { fontSize: 28, fontWeight: '800', color: '#FFFFFF' },
    emailText: { color: 'rgba(255,255,255,0.6)', fontSize: 13 },

    // Content
    content: {
        flex: 1, minHeight: 0,
        ...Platform.select({ web: { overflow: 'auto' as any }, default: {} }),
    },
    scrollContent: { padding: spacing.lg, paddingBottom: 100 },

    // Form
    formCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xl,
        padding: spacing.lg, borderWidth: 1, borderColor: colors.purpleBorder,
        ...Platform.select({
            web: { boxShadow: '0 2px 16px rgba(124,58,237,0.06)' } as any,
            default: { elevation: 3, shadowColor: colors.accent, shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } },
        }),
    },
    fieldHeader: {
        flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md,
    },
    fieldHeaderText: {
        fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginLeft: spacing.sm,
    },
    input: { marginBottom: spacing.md, backgroundColor: colors.surfaceLight },
    row: { flexDirection: 'row' },

    // Submit
    submitWrap: { marginTop: spacing.xl, borderRadius: borderRadius.lg, overflow: 'hidden' },
    submitButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 16,
    },
    submitText: { fontSize: 16, fontWeight: '700', color: '#fff', marginLeft: spacing.sm },

    snackbar: { backgroundColor: colors.success, marginBottom: spacing.lg },
})
