import React, { useRef, useEffect } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Dimensions, Platform, Animated } from 'react-native'
import { Text, Divider } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, borderRadius } from '../../constants/theme'

const { width } = Dimensions.get('window')

function SettingsItem({ icon, title, subtitle, onPress, iconBg }: {
    icon: string; title: string; subtitle?: string; onPress?: () => void; iconBg?: string;
}) {
    return (
        <TouchableOpacity onPress={onPress} style={styles.settingsItem} activeOpacity={0.7}>
            <View style={[styles.settingsIcon, { backgroundColor: iconBg || colors.accent + '12' }]}>
                <MaterialCommunityIcons name={icon as any} size={20} color={colors.accent} />
            </View>
            <View style={styles.settingsContent}>
                <Text style={styles.settingsTitle}>{title}</Text>
                {subtitle && <Text style={styles.settingsSubtitle}>{subtitle}</Text>}
            </View>
            <View style={styles.settingsArrow}>
                <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
            </View>
        </TouchableOpacity>
    )
}

function InfoCard({ icon, label, value, iconColor, index }: {
    icon: string; label: string; value: string; iconColor: string; index: number;
}) {
    const fadeAnim = useRef(new Animated.Value(0)).current
    const slideAnim = useRef(new Animated.Value(30)).current

    useEffect(() => {
        Animated.sequence([
            Animated.delay(300 + index * 100),
            Animated.parallel([
                Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
                Animated.spring(slideAnim, { toValue: 0, friction: 7, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])

    return (
        <Animated.View style={[styles.infoCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
            <View style={[styles.infoIconWrap, { backgroundColor: iconColor + '12' }]}>
                <MaterialCommunityIcons name={icon as any} size={18} color={iconColor} />
            </View>
            <Text style={styles.infoLabel}>{label}</Text>
            <Text style={styles.infoValue} numberOfLines={1}>{value || 'N/A'}</Text>
        </Animated.View>
    )
}

export default function ProfileScreen() {
    const navigation = useNavigation()
    const { user, profile, signOut, isGuest } = useAuthStore()

    const headerFade = useRef(new Animated.Value(0)).current
    const headerSlide = useRef(new Animated.Value(-30)).current
    const avatarScale = useRef(new Animated.Value(0)).current

    useEffect(() => {
        Animated.sequence([
            Animated.parallel([
                Animated.timing(headerFade, { toValue: 1, duration: 600, useNativeDriver: true }),
                Animated.spring(headerSlide, { toValue: 0, friction: 8, useNativeDriver: true }),
            ]),
            Animated.spring(avatarScale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
        ]).start()
    }, [])

    const getInitials = (name?: string) => {
        if (!name) return 'U'
        return name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2)
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Profile Header */}
            <View style={styles.headerWrap}>
                <LinearGradient
                    colors={[colors.primary, colors.primaryDark, '#2D1066']}
                    style={styles.header}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                >
                    <View style={styles.headerDecor1} />
                    <View style={styles.headerDecor2} />
                    <View style={styles.headerDecor3} />

                    <Animated.View style={{
                        opacity: headerFade,
                        transform: [{ translateY: headerSlide }],
                        alignItems: 'center',
                    }}>
                        <Animated.View style={[styles.avatarOuter, { transform: [{ scale: avatarScale }] }]}>
                            <LinearGradient
                                colors={[colors.accent, colors.primaryLight]}
                                style={styles.avatar}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <Text style={styles.avatarText}>{getInitials(profile?.full_name)}</Text>
                            </LinearGradient>
                        </Animated.View>

                        <Text style={styles.userName}>{profile?.full_name || 'Student'}</Text>
                        <Text style={styles.userEmail}>{user?.email}</Text>

                        <View style={styles.roleBadge}>
                            <MaterialCommunityIcons name="shield-check" size={12} color={colors.accent} />
                            <Text style={styles.roleText}>
                                {profile?.role?.toUpperCase() || 'STUDENT'}
                            </Text>
                        </View>
                    </Animated.View>
                </LinearGradient>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Info Cards */}
                <View style={styles.infoGrid}>
                    <InfoCard icon="identifier" label="ID Number" value={profile?.roll_number || ''} iconColor={colors.accent} index={0} />
                    <InfoCard icon="school" label="Department" value={profile?.department || ''} iconColor={colors.success} index={1} />
                    <InfoCard icon="calendar-clock" label="Year" value={profile?.year || ''} iconColor={colors.warning} index={2} />
                    <InfoCard icon="home-city" label="Home" value={profile?.home_address || ''} iconColor={colors.primaryLight} index={3} />
                    <InfoCard icon="train" label="Nearest Station" value={profile?.nearest_station || ''} iconColor={colors.accent} index={4} />
                </View>

                {/* Settings Section */}
                <View style={styles.sectionHeaderRow}>
                    <View style={[styles.sectionIcon, { backgroundColor: colors.accent + '12' }]}>
                        <MaterialCommunityIcons name="cog" size={18} color={colors.accent} />
                    </View>
                    <Text style={styles.sectionTitle}>Settings</Text>
                </View>
                <View style={styles.settingsCard}>
                    <SettingsItem
                        icon="account-edit"
                        title="Edit Profile"
                        subtitle={isGuest ? "Sign in to edit your profile" : "Update your information"}
                        onPress={() => !isGuest && navigation.navigate('EditProfile' as never)}
                        iconBg={colors.accent + '12'}
                    />
                    <View style={styles.divider} />
                    <SettingsItem
                        icon="bell-outline"
                        title="Notifications"
                        subtitle="Manage alerts"
                        iconBg={colors.warning + '12'}
                    />
                    <View style={styles.divider} />
                    <SettingsItem
                        icon="shield-lock"
                        title="Privacy"
                        subtitle="Account security"
                        iconBg={colors.success + '12'}
                    />
                    <View style={styles.divider} />
                    <SettingsItem
                        icon="help-circle"
                        title="Help & Support"
                        subtitle="FAQ and contact"
                        iconBg={colors.primaryLight + '12'}
                    />
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={() => signOut()} activeOpacity={0.8}>
                    <View style={styles.logoutIconWrap}>
                        <MaterialCommunityIcons name="logout" size={20} color={colors.error} />
                    </View>
                    <Text style={styles.logoutText}>Sign Out</Text>
                    <MaterialCommunityIcons name="chevron-right" size={20} color={colors.error + '60'} />
                </TouchableOpacity>

                <Text style={styles.version}>PVPPCOE&VA v1.0.0</Text>
            </ScrollView>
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
        paddingTop: Platform.OS === 'web' ? 32 : 64,
        paddingBottom: spacing.xl + spacing.sm,
        borderBottomLeftRadius: borderRadius.xxxl,
        borderBottomRightRadius: borderRadius.xxxl,
        overflow: 'hidden', alignItems: 'center',
    },
    headerDecor1: {
        position: 'absolute', top: -50, right: -40,
        width: 180, height: 180, borderRadius: 90,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    headerDecor2: {
        position: 'absolute', bottom: -20, left: -60,
        width: 150, height: 150, borderRadius: 75,
        backgroundColor: 'rgba(255,255,255,0.04)',
    },
    headerDecor3: {
        position: 'absolute', top: 40, left: 30,
        width: 60, height: 60, borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.03)',
    },

    // Avatar
    avatarOuter: {
        marginBottom: spacing.md,
        ...Platform.select({
            web: { boxShadow: '0 8px 30px rgba(124, 58, 237, 0.5)' } as any,
            default: {
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.5,
                shadowRadius: 20,
                elevation: 15,
            },
        }),
    },
    avatar: {
        width: 100, height: 100, borderRadius: 50,
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 3, borderColor: 'rgba(255,255,255,0.25)',
    },
    avatarText: { fontSize: 36, fontWeight: '800', color: '#fff' },
    userName: {
        fontSize: 24, fontWeight: '800', color: '#FFFFFF',
        marginBottom: 4, letterSpacing: -0.5,
    },
    userEmail: {
        fontSize: 14, color: 'rgba(255,255,255,0.6)',
        marginBottom: spacing.md,
    },
    roleBadge: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2,
        borderRadius: borderRadius.full,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)',
    },
    roleText: {
        fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.8)',
        marginLeft: 4, letterSpacing: 1,
    },

    // Content
    content: {
        flex: 1, minHeight: 0,
        ...Platform.select({ web: { overflow: 'auto' as any }, default: {} }),
    },
    scrollContent: { padding: spacing.lg, paddingBottom: 100 },

    // Info Grid
    infoGrid: {
        flexDirection: 'row', flexWrap: 'wrap',
        marginBottom: spacing.lg, marginHorizontal: -spacing.xs,
    },
    infoCard: {
        width: '48%' as any, backgroundColor: colors.surface,
        margin: '1%' as any, padding: spacing.md,
        borderRadius: borderRadius.xl, alignItems: 'center',
        borderWidth: 1, borderColor: colors.purpleBorder,
        ...Platform.select({
            web: { boxShadow: '0 2px 10px rgba(124,58,237,0.05)' } as any,
            default: { elevation: 2, shadowColor: colors.accent, shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
        }),
    },
    infoIconWrap: {
        width: 40, height: 40, borderRadius: 14,
        justifyContent: 'center', alignItems: 'center', marginBottom: spacing.sm,
    },
    infoLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '600', marginBottom: 2 },
    infoValue: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, textAlign: 'center' },

    // Section
    sectionHeaderRow: {
        flexDirection: 'row', alignItems: 'center',
        marginBottom: spacing.md, marginTop: spacing.sm,
    },
    sectionIcon: {
        width: 32, height: 32, borderRadius: 10,
        justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm,
    },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },

    // Settings
    settingsCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xl,
        overflow: 'hidden', borderWidth: 1, borderColor: colors.purpleBorder,
        ...Platform.select({
            web: { boxShadow: '0 2px 12px rgba(124,58,237,0.05)' } as any,
            default: { elevation: 2, shadowColor: colors.accent, shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
        }),
    },
    settingsItem: {
        flexDirection: 'row', alignItems: 'center', padding: spacing.md + 2,
    },
    settingsIcon: {
        width: 40, height: 40, borderRadius: 14,
        justifyContent: 'center', alignItems: 'center', marginRight: spacing.md,
    },
    settingsContent: { flex: 1 },
    settingsTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
    settingsSubtitle: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
    settingsArrow: {
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: colors.surfaceLight, justifyContent: 'center', alignItems: 'center',
    },
    divider: {
        height: 1, backgroundColor: colors.surfaceLight, marginLeft: 68,
    },

    // Logout
    logoutButton: {
        marginTop: spacing.xl,
        borderRadius: borderRadius.xl,
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: spacing.md + 2, paddingHorizontal: spacing.lg,
        borderWidth: 1.5, borderColor: colors.error + '25',
        backgroundColor: colors.error + '06',
    },
    logoutIconWrap: {
        width: 38, height: 38, borderRadius: 12,
        backgroundColor: colors.error + '12',
        justifyContent: 'center', alignItems: 'center', marginRight: spacing.md,
    },
    logoutText: {
        fontSize: 16, fontWeight: '700', color: colors.error, flex: 1,
    },
    version: {
        textAlign: 'center', fontSize: 12, color: colors.textMuted,
        marginTop: spacing.xl, letterSpacing: 0.5,
    },
})
