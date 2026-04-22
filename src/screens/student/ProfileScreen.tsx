import React, { useRef, useEffect } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Dimensions, Platform, Animated, Linking, Alert } from 'react-native'
import { Text } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'

const { width } = Dimensions.get('window')

function SettingsItem({ icon, title, subtitle, onPress, iconBg, iconColor }: any) {
    return (
        <TouchableOpacity onPress={onPress} style={styles.settingsItem} activeOpacity={0.7}>
            <View style={[styles.settingsIcon, { backgroundColor: iconBg || 'rgba(99,103,255,0.08)' }]}>
                <MaterialCommunityIcons name={icon} size={20} color={iconColor || colors.primary} />
            </View>
            <View style={styles.settingsContent}>
                <Text style={styles.settingsTitle}>{title}</Text>
                {subtitle && <Text style={styles.settingsSub}>{subtitle}</Text>}
            </View>
            <View style={styles.settingsArrow}>
                <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textMuted} />
            </View>
        </TouchableOpacity>
    )
}

function InfoCard({ icon, label, value, iconColor, index }: any) {
    const fade = useRef(new Animated.Value(0)).current
    const slide = useRef(new Animated.Value(25)).current
    useEffect(() => {
        Animated.sequence([
            Animated.delay(250 + index * 90),
            Animated.parallel([
                Animated.timing(fade, { toValue: 1, duration: 350, useNativeDriver: true }),
                Animated.spring(slide, { toValue: 0, friction: 7, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])
    return (
        <Animated.View style={[styles.infoCard, { opacity: fade, transform: [{ translateY: slide }] }]}>
            <View style={[styles.infoIconWrap, { backgroundColor: iconColor + '10' }]}>
                <MaterialCommunityIcons name={icon} size={17} color={iconColor} />
            </View>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue} numberOfLines={1}>{value || 'N/A'}</Text>
        </Animated.View>
    )
}

export default function ProfileScreen() {
    const navigation = useNavigation()
    const { user, profile, signOut, isGuest } = useAuthStore()

    const hFade = useRef(new Animated.Value(0)).current
    const hSlide = useRef(new Animated.Value(-25)).current
    const avScale = useRef(new Animated.Value(0)).current

    useEffect(() => {
        Animated.sequence([
            Animated.parallel([
                Animated.timing(hFade, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.spring(hSlide, { toValue: 0, friction: 8, useNativeDriver: true }),
            ]),
            Animated.spring(avScale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
        ]).start()
    }, [])

    const getInitials = (name?: string) => {
        if (!name) return 'U'
        return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
    }

    const handleHelpSupport = async () => {
        const supportEmail = 'vppcoe@gmail.com'
        const mailUrl = `mailto:${supportEmail}?subject=Support%20Request%20-%20PVPPCOE%20Student%20App`
        const canOpen = await Linking.canOpenURL(mailUrl)
        if (canOpen) {
            await Linking.openURL(mailUrl)
        } else {
            Alert.alert('Help & Support', `Email us at ${supportEmail}`)
        }
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            <View style={styles.headerWrap}>
                <LinearGradient colors={gradients.header as [string, string, ...string[]]} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }}>
                    <View style={styles.headerDecor1} />
                    <View style={styles.headerDecor2} />

                    <Animated.View style={{ opacity: hFade, transform: [{ translateY: hSlide }], alignItems: 'center' }}>
                        <Animated.View style={[styles.avatarOuter, { transform: [{ scale: avScale }] }]}>
                            <LinearGradient colors={['#C9BEFF', '#8494FF']} style={styles.avatar} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
                                <Text style={styles.avatarText}>{getInitials(profile?.full_name)}</Text>
                            </LinearGradient>
                            <View style={styles.avatarBadge}>
                                <MaterialCommunityIcons name="check" size={11} color="#fff" />
                            </View>
                        </Animated.View>
                        <Text style={styles.userName}>{profile?.full_name || 'Student'}</Text>
                        <Text style={styles.userEmail}>{user?.email}</Text>
                        <View style={styles.rolePill}>
                            <View style={styles.roleOnline} />
                            <Text style={styles.roleText}>{profile?.role?.toUpperCase() || 'STUDENT'}</Text>
                        </View>
                    </Animated.View>
                </LinearGradient>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                <View style={styles.infoGrid}>
                    <InfoCard icon="identifier" label="ID Number" value={profile?.roll_number || ''} iconColor={colors.primary} index={0} />
                    <InfoCard icon="school" label="Department" value={profile?.department || ''} iconColor={colors.success} index={1} />
                    <InfoCard icon="calendar-clock" label="Year" value={profile?.year || ''} iconColor="#FF8A65" index={2} />
                    <InfoCard icon="home-city" label="Home" value={profile?.home_address || ''} iconColor={colors.info} index={3} />
                    <InfoCard icon="train" label="Station" value={profile?.nearest_station || ''} iconColor={colors.primary} index={4} />
                </View>

                <View style={styles.secRow}>
                    <View style={[styles.secDot, { backgroundColor: colors.primary }]} />
                    <Text style={styles.secTitle}>Settings</Text>
                </View>
                <View style={styles.settingsCard}>
                    <SettingsItem icon="account-edit" title="Edit Profile" subtitle={isGuest ? "Sign in to edit" : "Update info"} onPress={() => !isGuest && navigation.navigate('EditProfile' as never)} iconBg="rgba(99,103,255,0.08)" iconColor={colors.primary} />
                    <View style={styles.divider} />
                    <SettingsItem icon="bell-outline" title="Notifications" subtitle="Manage alerts" iconBg={colors.warningMuted} iconColor={colors.warning} />
                    <View style={styles.divider} />
                    <SettingsItem icon="shield-lock" title="Privacy" subtitle="Account security" iconBg={colors.successMuted} iconColor={colors.success} />
                    <View style={styles.divider} />
                    <SettingsItem icon="help-circle" title="Help & Support" subtitle="vppcoe@gmail.com" onPress={handleHelpSupport} iconBg={colors.infoMuted} iconColor={colors.info} />
                </View>

                <TouchableOpacity style={styles.logoutBtn} onPress={() => signOut()} activeOpacity={0.8}>
                    <View style={styles.logoutIconWrap}>
                        <MaterialCommunityIcons name="logout" size={20} color={colors.error} />
                    </View>
                    <Text style={styles.logoutText}>Sign Out</Text>
                    <MaterialCommunityIcons name="chevron-right" size={20} color={colors.error + '55'} />
                </TouchableOpacity>

                <Text style={styles.version}>PVPPCOE&VA v1.0.0</Text>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1, backgroundColor: colors.background,
        ...Platform.select({ web: { height: '100vh' as any, overflow: 'hidden' as any }, default: {} }),
    },
    headerWrap: { flexShrink: 0 },
    header: {
        paddingTop: Platform.OS === 'web' ? 32 : 64,
        paddingBottom: spacing.xl + spacing.sm,
        borderBottomLeftRadius: borderRadius.xxxl, borderBottomRightRadius: borderRadius.xxxl,
        overflow: 'hidden', alignItems: 'center',
    },
    headerDecor1: { position: 'absolute', top: -30, right: -30, width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(201,190,255,0.12)' },
    headerDecor2: { position: 'absolute', bottom: -16, left: -40, width: 110, height: 110, borderRadius: 55, backgroundColor: 'rgba(255,219,253,0.10)' },

    avatarOuter: {
        marginBottom: spacing.md, position: 'relative',
        ...Platform.select({
            web: { boxShadow: '0 12px 40px rgba(99,103,255,0.30)' } as any,
            default: { elevation: 14, shadowColor: colors.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.28, shadowRadius: 20 },
        }),
    },
    avatar: {
        width: 96, height: 96, borderRadius: 34,
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 3, borderColor: 'rgba(255,255,255,0.22)',
    },
    avatarText: { fontSize: 34, fontWeight: '800', color: '#fff' },
    avatarBadge: {
        position: 'absolute', bottom: 2, right: 2,
        width: 26, height: 26, borderRadius: 13, backgroundColor: colors.success,
        justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: colors.primary,
    },
    userName: { fontSize: 23, fontWeight: '800', color: '#FFFFFF', marginBottom: 3, letterSpacing: -0.4 },
    userEmail: { fontSize: 13, color: colors.textOnDarkMuted, marginBottom: spacing.md },
    rolePill: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 14, paddingVertical: 5,
        borderRadius: borderRadius.full, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
    },
    roleOnline: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.accentSoft, marginRight: 7 },
    roleText: { fontSize: 11, fontWeight: '800', color: colors.textOnDarkMuted, letterSpacing: 1.4 },

    content: { flex: 1, minHeight: 0, ...Platform.select({ web: { overflow: 'auto' as any }, default: {} }) },
    scroll: { padding: spacing.lg, paddingBottom: 100 },

    infoGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.lg, marginHorizontal: -4 },
    infoCard: {
        width: '48%' as any, margin: '1%' as any, padding: spacing.md,
        borderRadius: borderRadius.xl, alignItems: 'center',
        backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border,
        ...Platform.select({
            web: { boxShadow: '0 2px 10px rgba(99,103,255,0.04)' } as any,
            default: { elevation: 2, shadowColor: colors.primary, shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
        }),
    },
    infoIconWrap: { width: 38, height: 38, borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.sm },
    infoLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '600', marginBottom: 2 },
    infoValue: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },

    secRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md, marginTop: spacing.sm },
    secDot: { width: 4, height: 18, borderRadius: 2, marginRight: spacing.sm },
    secTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },

    settingsCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xxl, overflow: 'hidden',
        borderWidth: 1.5, borderColor: colors.border,
        ...Platform.select({
            web: { boxShadow: '0 2px 14px rgba(99,103,255,0.04)' } as any,
            default: { elevation: 2, shadowColor: colors.primary, shadowOpacity: 0.04, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
        }),
    },
    settingsItem: { flexDirection: 'row', alignItems: 'center', padding: spacing.md + 2 },
    settingsIcon: { width: 40, height: 40, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
    settingsContent: { flex: 1 },
    settingsTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
    settingsSub: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
    settingsArrow: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surfaceLight, justifyContent: 'center', alignItems: 'center' },
    divider: { height: 1, backgroundColor: colors.borderLight, marginLeft: 68 },

    logoutBtn: {
        marginTop: spacing.xl, borderRadius: borderRadius.xxl, flexDirection: 'row', alignItems: 'center',
        paddingVertical: spacing.md + 2, paddingHorizontal: spacing.lg,
        borderWidth: 1.5, borderColor: colors.error + '20', backgroundColor: colors.errorMuted,
    },
    logoutIconWrap: { width: 38, height: 38, borderRadius: 14, backgroundColor: colors.error + '10', justifyContent: 'center', alignItems: 'center', marginRight: spacing.md },
    logoutText: { fontSize: 16, fontWeight: '700', color: colors.error, flex: 1 },
    version: { textAlign: 'center', fontSize: 12, color: colors.textMuted, marginTop: spacing.xl, letterSpacing: 0.5 },
})
