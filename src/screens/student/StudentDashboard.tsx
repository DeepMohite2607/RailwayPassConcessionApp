import React, { useEffect, useState, useCallback } from 'react'
import {
    View, StyleSheet, ScrollView, TouchableOpacity,
    RefreshControl, Dimensions, StatusBar, Platform
} from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Text, ActivityIndicator, Avatar, Snackbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase } from '../../services/supabase'
import { colors, spacing, elevation, statusConfig } from '../../constants/theme'
import { Concession } from '../../types'

const { width } = Dimensions.get('window')

function StatPill({ icon, count, label, color, bg }: {
    icon: string; count: number; label: string; color: string; bg: string
}) {
    return (
        <View style={styles.statPill}>
            <View style={[styles.statIconBg, { backgroundColor: bg }]}>
                <MaterialCommunityIcons name={icon as any} size={18} color={color} />
            </View>
            <Text style={styles.statCount}>{count}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    )
}

function ServiceCard({ icon, title, subtitle, gradient, onPress }: {
    icon: string; title: string; subtitle: string; gradient: string[]; onPress: () => void
}) {
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.88} style={styles.serviceCardWrap}>
            <View style={styles.serviceCard}>
                <LinearGradient
                    colors={gradient as any}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    style={styles.serviceIconGradient}
                >
                    <MaterialCommunityIcons name={icon as any} size={24} color="#fff" />
                </LinearGradient>
                <Text style={styles.serviceTitle}>{title}</Text>
                <Text style={styles.serviceSubtitle}>{subtitle}</Text>
                <View style={styles.serviceArrow}>
                    <MaterialCommunityIcons name="arrow-right" size={14} color={colors.textMuted} />
                </View>
            </View>
        </TouchableOpacity>
    )
}

export default function StudentDashboard() {
    const navigation = useNavigation()
    const { user, profile } = useAuthStore()
    const route = useRoute()
    const [concessions, setConcessions] = useState<Concession[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [showSuccessToast, setShowSuccessToast] = useState(false)

    const fetchConcessions = useCallback(async () => {
        if (!user?.id) return
        try {
            const { data, error } = await supabase
                .from('concessions').select('*')
                .eq('student_id', user.id).order('created_at', { ascending: false })
            if (!error) setConcessions(data || [])
        } catch (e) { console.error(e) }
        finally { setLoading(false) }
    }, [user?.id])

    useFocusEffect(useCallback(() => { fetchConcessions() }, [fetchConcessions]))

    useEffect(() => {
        if ((route.params as any)?.submitted) {
            setShowSuccessToast(true)
            navigation.setParams({ submitted: false } as any)
        }
    }, [(route.params as any)?.submitted])

    const onRefresh = async () => { setRefreshing(true); await fetchConcessions(); setRefreshing(false) }

    const pendingCount  = concessions.filter(a => a.status === 'pending').length
    const approvedCount = concessions.filter(a => a.status === 'approved').length
    const firstName = profile?.full_name?.split(' ')[0] || 'Student'
    const hours = new Date().getHours()
    const greeting = hours < 12 ? 'Good morning' : hours < 17 ? 'Good afternoon' : 'Good evening'

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />

            <LinearGradient
                colors={[colors.primaryDark, colors.primary, colors.primaryLight]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={styles.topBar}>
                    <View>
                        <Text style={styles.greetText}>{greeting} 👋</Text>
                        <Text style={styles.nameText}>{firstName}</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.navigate('Profile' as never)} activeOpacity={0.8}>
                        <View style={styles.avatarRing}>
                            <Avatar.Text
                                size={44}
                                label={(profile?.full_name || 'S').charAt(0).toUpperCase()}
                                style={styles.avatar}
                                labelStyle={{ fontWeight: '800', color: '#fff', fontSize: 18 }}
                            />
                        </View>
                    </TouchableOpacity>
                </View>

                <View style={styles.statsRow}>
                    <StatPill icon="clock"                     count={pendingCount}        label="Pending"  color={colors.warning} bg={colors.warningLight} />
                    <View style={styles.statDivider} />
                    <StatPill icon="check-decagram-outline"         count={approvedCount}       label="Approved" color={colors.success} bg={colors.successLight} />
                    <View style={styles.statDivider} />
                    <StatPill icon="file-document-multiple-outline" count={concessions.length}  label="Total"    color={colors.accent}  bg={colors.accentPale} />
                </View>
            </LinearGradient>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
                        tintColor={colors.accent} colors={[colors.accent]} />
                }
            >
                {/* Quick Apply Banner */}
                <TouchableOpacity activeOpacity={0.92} onPress={() => navigation.navigate('ConcessionForm' as never)}>
                    <LinearGradient
                        colors={[colors.accent, colors.accentLight]}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={styles.applyBanner}
                    >
                        <View style={styles.applyBannerLeft}>
                            <Text style={styles.applyBannerLabel}>CONCESSION PASS</Text>
                            <Text style={styles.applyBannerTitle}>Apply for New Pass</Text>
                            <Text style={styles.applyBannerSub}>Quick & easy application</Text>
                        </View>
                        <View style={styles.applyBannerIcon}>
                            <MaterialCommunityIcons name="ticket-confirmation-outline" size={52} color="rgba(255,255,255,0.2)" />
                        </View>
                        <View style={styles.applyArrow}>
                            <MaterialCommunityIcons name="arrow-right" size={18} color="#fff" />
                        </View>
                    </LinearGradient>
                </TouchableOpacity>

                {/* Services */}
                <View style={styles.sectionRow}>
                    <Text style={styles.sectionTitle}>Services</Text>
                </View>
                <View style={styles.servicesGrid}>
                    <ServiceCard icon="calendar-star"                title="Events"    subtitle="Campus life"     gradient={['#11998e','#38ef7d']}             onPress={() => navigation.navigate('Events' as never)} />
                    <ServiceCard icon="bell-badge-outline"           title="Notices"   subtitle="College updates" gradient={[colors.warning,'#FFCA28']}         onPress={() => navigation.navigate('Notices' as never)} />
                    <ServiceCard icon="card-account-details-outline" title="Digital ID" subtitle="Your identity"  gradient={[colors.accent,colors.primaryLight]} onPress={() => navigation.navigate('DigitalIDCard' as never)} />
                    <ServiceCard icon="ticket-percent"               title="My Passes" subtitle="View history"    gradient={['#E94560','#C2185B']}               onPress={() => navigation.navigate('ConcessionsList' as never)} />
                </View>

                {/* Recent Activity */}
                <View style={styles.sectionRow}>
                    <Text style={styles.sectionTitle}>Recent Activity</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('ConcessionsList' as never)}>
                        <Text style={styles.viewAll}>View all →</Text>
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <ActivityIndicator color={colors.accent} style={{ marginTop: 32 }} />
                ) : concessions.length === 0 ? (
                    <View style={styles.emptyBox}>
                        <View style={styles.emptyIconBg}>
                            <MaterialCommunityIcons name="ticket-outline" size={32} color={colors.textMuted} />
                        </View>
                        <Text style={styles.emptyTitle}>No applications yet</Text>
                        <Text style={styles.emptySub}>Your submitted passes will appear here</Text>
                        <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate('ConcessionForm' as never)}>
                            <Text style={styles.emptyBtnText}>Start Application</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    concessions.slice(0, 3).map((app) => {
                        const cfg = statusConfig[app.status as keyof typeof statusConfig] || statusConfig.pending
                        return (
                            <TouchableOpacity
                                key={app.id} activeOpacity={0.85}
                                onPress={() => navigation.navigate('ConcessionsList' as never)}
                                style={styles.activityCard}
                            >
                                <View style={[styles.activityLeft, { backgroundColor: cfg.background }]}>
                                    <MaterialCommunityIcons name={cfg.icon as any} size={20} color={cfg.color} />
                                </View>
                                <View style={styles.activityMid}>
                                    <Text style={styles.activityRoute}>{app.from_station} → {app.to_station}</Text>
                                    <Text style={styles.activityMeta}>{app.class_type} class • {app.duration}</Text>
                                </View>
                                <View style={styles.activityRight}>
                                    <View style={[styles.statusChip, { backgroundColor: cfg.background }]}>
                                        <Text style={[styles.statusChipText, { color: cfg.color }]}>{cfg.label}</Text>
                                    </View>
                                    <Text style={styles.activityDate}>
                                        {new Date(app.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        )
                    })
                )}
            </ScrollView>

            <Snackbar
                visible={showSuccessToast}
                onDismiss={() => setShowSuccessToast(false)}
                duration={3000}
                style={styles.snackbar}
                action={{ label: 'OK', onPress: () => setShowSuccessToast(false) }}
            >
                ✓ Application submitted successfully!
            </Snackbar>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    header: {
        paddingTop: 58, paddingHorizontal: spacing.lg, paddingBottom: 28,
        borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    },
    topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
    greetText: { fontSize: 14, color: 'rgba(255,255,255,0.65)', marginBottom: 2 },
    nameText: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
    avatarRing: { padding: 3, borderRadius: 26, borderWidth: 2, borderColor: 'rgba(255,255,255,0.45)' },
    avatar: { backgroundColor: 'rgba(255,255,255,0.2)' },

    statsRow: {
        flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.13)',
        borderRadius: 18, padding: 16, alignItems: 'center', justifyContent: 'space-between',
    },
    statPill: { flex: 1, alignItems: 'center' },
    statIconBg: { width: 34, height: 34, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
    statCount: { fontSize: 22, fontWeight: '800', color: '#fff' },
    statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 1, fontWeight: '600' },
    statDivider: { width: 1, height: 36, backgroundColor: 'rgba(255,255,255,0.15)' },

    content: { flex: 1 },
    scrollContent: { padding: spacing.lg, paddingBottom: 60 },

    applyBanner: {
        borderRadius: 20, padding: 20, marginBottom: 24,
        flexDirection: 'row', alignItems: 'center', overflow: 'hidden', minHeight: 96,
        ...elevation.md,
    },
    applyBannerLeft: { flex: 1 },
    applyBannerLabel: { fontSize: 10, color: 'rgba(255,255,255,0.8)', fontWeight: '800', letterSpacing: 1.2, marginBottom: 4 },
    applyBannerTitle: { fontSize: 20, fontWeight: '800', color: '#fff', marginBottom: 2 },
    applyBannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)' },
    applyBannerIcon: { position: 'absolute', right: 50, top: 0 },
    applyArrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center' },

    sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.3 },
    viewAll: { fontSize: 13, color: colors.accent, fontWeight: '700' },

    servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6, marginBottom: 28 },
    serviceCardWrap: { width: '50%', padding: 6 },
    serviceCard: {
        backgroundColor: colors.surface, borderRadius: 18, padding: 18,
        borderWidth: 1, borderColor: colors.border, minHeight: 130,
        ...elevation.sm,
    },
    serviceIconGradient: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
    serviceTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
    serviceSubtitle: { fontSize: 12, color: colors.textMuted },
    serviceArrow: { position: 'absolute', bottom: 14, right: 14 },

    activityCard: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.surface, borderRadius: 16,
        padding: 14, marginBottom: 10,
        borderWidth: 1, borderColor: colors.border,
        ...elevation.sm,
    },
    activityLeft: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
    activityMid: { flex: 1 },
    activityRoute: { fontSize: 14, fontWeight: '700', color: colors.textPrimary, marginBottom: 3 },
    activityMeta: { fontSize: 12, color: colors.textMuted },
    activityRight: { alignItems: 'flex-end' },
    statusChip: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8, marginBottom: 4 },
    statusChipText: { fontSize: 11, fontWeight: '800' },
    activityDate: { fontSize: 11, color: colors.textMuted },

    emptyBox: { alignItems: 'center', paddingVertical: 52 },
    emptyIconBg: { width: 72, height: 72, borderRadius: 20, backgroundColor: colors.surfaceLight, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    emptyTitle: { fontSize: 17, fontWeight: '700', color: colors.textSecondary, marginBottom: 6 },
    emptySub: { fontSize: 13, color: colors.textMuted, marginBottom: 20 },
    emptyBtn: { backgroundColor: colors.accentPale, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 30 },
    emptyBtnText: { color: colors.accent, fontWeight: '700', fontSize: 14 },

    snackbar: { backgroundColor: colors.successText, marginBottom: 20, borderRadius: 12 },
})