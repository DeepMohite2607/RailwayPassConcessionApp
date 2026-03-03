import React, { useEffect, useState, useCallback, useRef } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions, StatusBar, Animated, Platform, Easing } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Text, Card, ActivityIndicator, Avatar, Snackbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius } from '../../constants/theme'
import { Concession } from '../../types'

const { width } = Dimensions.get('window')

function StatCard({ icon, count, label, color, delay }: { icon: string; count: number; label: string; color: string; delay?: number }) {
    const scaleAnim = useRef(new Animated.Value(0)).current
    const opacityAnim = useRef(new Animated.Value(0)).current

    useEffect(() => {
        Animated.sequence([
            Animated.delay(delay || 0),
            Animated.parallel([
                Animated.spring(scaleAnim, { toValue: 1, friction: 6, useNativeDriver: true }),
                Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])

    return (
        <Animated.View style={[styles.statCardOuter, { opacity: opacityAnim, transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: color + '20' }]}>
                    <MaterialCommunityIcons name={icon as any} size={18} color={color} />
                </View>
                <Text style={styles.statNumber}>{count}</Text>
                <Text style={styles.statLabel}>{label}</Text>
            </View>
        </Animated.View>
    )
}

function QuickActionCard({ icon, title, subtitle, color, onPress, delay }: any) {
    const slideAnim = useRef(new Animated.Value(30)).current
    const opacityAnim = useRef(new Animated.Value(0)).current

    useEffect(() => {
        Animated.sequence([
            Animated.delay(delay || 0),
            Animated.parallel([
                Animated.spring(slideAnim, { toValue: 0, friction: 8, useNativeDriver: true }),
                Animated.timing(opacityAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])

    return (
        <Animated.View style={[styles.actionCardWrapper, { opacity: opacityAnim, transform: [{ translateY: slideAnim }] }]}>
            <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
                <View style={styles.actionCard}>
                    <View style={[styles.actionIconCircle, { backgroundColor: color + '12' }]}>
                        <MaterialCommunityIcons name={icon} size={26} color={color} />
                    </View>
                    <Text style={styles.actionTitle}>{title}</Text>
                    <Text style={styles.actionSubtitle}>{subtitle}</Text>
                    <View style={styles.actionArrow}>
                        <MaterialCommunityIcons name="arrow-right" size={14} color={color} />
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    )
}

function RecentAppCard({ app, index }: { app: Concession; index: number }) {
    const slideAnim = useRef(new Animated.Value(30)).current
    const opacityAnim = useRef(new Animated.Value(0)).current

    useEffect(() => {
        Animated.sequence([
            Animated.delay(index * 80 + 600),
            Animated.parallel([
                Animated.spring(slideAnim, { toValue: 0, friction: 7, useNativeDriver: true }),
                Animated.timing(opacityAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])

    const statusColor =
        app.status === 'approved' ? colors.success :
            app.status === 'collected' ? colors.primary :
                app.status === 'rejected' ? colors.error : colors.warning

    const statusLabel =
        app.status === 'approved' ? 'Approved' :
            app.status === 'collected' ? 'Collected' :
                app.status === 'rejected' ? 'Rejected' : 'Pending'

    return (
        <Animated.View style={{ opacity: opacityAnim, transform: [{ translateY: slideAnim }] }}>
            <View style={styles.itemCard}>
                <LinearGradient
                    colors={[statusColor, statusColor + '60']}
                    style={styles.statusBar}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                />
                <View style={styles.itemContent}>
                    <View style={styles.itemInfo}>
                        <View style={styles.itemRouteRow}>
                            <View style={[styles.itemDot, { backgroundColor: colors.accent }]} />
                            <Text style={styles.itemRoute}>{app.from_station}</Text>
                            <MaterialCommunityIcons name="arrow-right" size={14} color={colors.textMuted} style={{ marginHorizontal: 4 }} />
                            <View style={[styles.itemDot, { backgroundColor: colors.success }]} />
                            <Text style={styles.itemRoute}>{app.to_station}</Text>
                        </View>
                        <View style={styles.itemMetaRow}>
                            <Text style={styles.itemMeta}>{app.class_type} • {app.duration}</Text>
                            <View style={[styles.itemStatusChip, { backgroundColor: statusColor + '15' }]}>
                                <Text style={[styles.itemStatusText, { color: statusColor }]}>{statusLabel}</Text>
                            </View>
                        </View>
                    </View>
                    <View style={styles.itemRight}>
                        <Text style={styles.itemDate}>
                            {new Date(app.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </Text>
                        <View style={styles.itemChevron}>
                            <MaterialCommunityIcons name="chevron-right" size={16} color={colors.textMuted} />
                        </View>
                    </View>
                </View>
            </View>
        </Animated.View>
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
    const [notificationMessage, setNotificationMessage] = useState('')

    const headerFade = useRef(new Animated.Value(0)).current
    const headerSlide = useRef(new Animated.Value(-20)).current

    useEffect(() => {
        Animated.parallel([
            Animated.timing(headerFade, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.spring(headerSlide, { toValue: 0, friction: 8, useNativeDriver: true }),
        ]).start()
    }, [])

    const fetchConcessions = useCallback(async () => {
        if (!user?.id) return
        try {
            const { data, error } = await supabase
                .from('concessions')
                .select('*')
                .eq('student_id', user.id)
                .order('created_at', { ascending: false })
            if (!error) setConcessions(data || [])
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }, [user?.id])

    useFocusEffect(useCallback(() => { fetchConcessions() }, [fetchConcessions]))

    useEffect(() => {
        if (!user?.id) return
        const channel = supabase
            .channel('student-updates')
            .on(
                'postgres_changes',
                { event: 'UPDATE', schema: 'public', table: 'concessions', filter: `student_id=eq.${user.id}` },
                (payload) => {
                    if (payload.new && payload.old && payload.new.status !== payload.old.status) {
                        if (payload.new.status === 'approved') {
                            setNotificationMessage('Your concession has been APPROVED!')
                            setShowSuccessToast(true)
                        } else if (payload.new.status === 'rejected') {
                            setNotificationMessage('Your concession was rejected.')
                            setShowSuccessToast(true)
                        }
                    }
                    fetchConcessions()
                }
            )
            .subscribe()
        return () => { supabase.removeChannel(channel) }
    }, [user?.id])

    useEffect(() => {
        if ((route.params as any)?.submitted) {
            setNotificationMessage('Application submitted successfully')
            setShowSuccessToast(true)
            navigation.setParams({ submitted: false } as any)
        }
    }, [(route.params as any)?.submitted])

    const onRefresh = async () => {
        setRefreshing(true)
        await fetchConcessions()
        setRefreshing(false)
    }

    const pendingCount = concessions.filter(a => a.status === 'pending').length
    const approvedCount = concessions.filter(a => a.status === 'approved').length

    const greeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return 'Good Morning'
        if (hour < 17) return 'Good Afternoon'
        return 'Good Evening'
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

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
                    <View style={styles.headerDecor3} />

                    <Animated.View style={{ opacity: headerFade, transform: [{ translateY: headerSlide }] }}>
                        <View style={styles.headerTop}>
                            <View>
                                <Text style={styles.greeting}>{greeting()} 👋</Text>
                                <Text style={styles.userName}>{profile?.full_name?.split(' ')[0] || 'Student'}</Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('Profile' as never)}
                                activeOpacity={0.8}
                            >
                                <LinearGradient
                                    colors={[colors.accent + '80', colors.primaryLight + '60']}
                                    style={styles.avatarGradient}
                                >
                                    <Text style={styles.avatarText}>
                                        {(profile?.full_name || 'S').charAt(0).toUpperCase()}
                                    </Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.statsContainer}>
                            <StatCard icon="clock-outline" count={pendingCount} label="Pending" color={colors.warning} delay={200} />
                            <StatCard icon="check-decagram" count={approvedCount} label="Approved" color={colors.success} delay={400} />
                            <StatCard icon="layers-outline" count={concessions.length} label="Total" color="#FFFFFF" delay={600} />
                        </View>
                    </Animated.View>
                </LinearGradient>
            </View>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
                        tintColor={colors.accent} colors={[colors.accent]}
                        progressBackgroundColor={colors.surface}
                    />
                }
            >
                {/* Services */}
                <View style={styles.sectionHeader}>
                    <View style={styles.sectionHeaderLeft}>
                        <View style={[styles.sectionDot, { backgroundColor: colors.accent }]} />
                        <Text style={styles.sectionTitle}>Services</Text>
                    </View>
                </View>

                <View style={styles.grid}>
                    <QuickActionCard
                        icon="ticket-percent-outline"
                        title="New Request"
                        subtitle="Apply Concession"
                        color={colors.accent}
                        onPress={() => navigation.navigate('ConcessionForm' as never)}
                        delay={300}
                    />
                    <QuickActionCard
                        icon="calendar-month-outline"
                        title="Events"
                        subtitle="Campus Vibes"
                        color={colors.success}
                        onPress={() => navigation.navigate('Events' as never)}
                        delay={450}
                    />
                    <QuickActionCard
                        icon="bell-ring-outline"
                        title="Notices"
                        subtitle="College Updates"
                        color={colors.warning}
                        onPress={() => navigation.navigate('Notices' as never)}
                        delay={600}
                    />
                    <QuickActionCard
                        icon="card-account-details-outline"
                        title="Digital ID"
                        subtitle="Your Identity"
                        color={colors.primaryLight}
                        onPress={() => navigation.navigate('DigitalIDCard' as never)}
                        delay={750}
                    />
                </View>

                {/* Recent Activity */}
                <View style={styles.sectionHeader}>
                    <View style={styles.sectionHeaderLeft}>
                        <View style={[styles.sectionDot, { backgroundColor: colors.warning }]} />
                        <Text style={styles.sectionTitle}>Recent Activity</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('ConcessionsList' as never)}
                        style={styles.seeAllBtn}
                    >
                        <Text style={styles.seeAll}>View All</Text>
                        <MaterialCommunityIcons name="chevron-right" size={16} color={colors.accent} />
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <View style={styles.loaderWrap}>
                        <ActivityIndicator color={colors.accent} size="large" />
                    </View>
                ) : concessions.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconWrap}>
                            <LinearGradient
                                colors={[colors.purpleTint, 'rgba(124,58,237,0.03)']}
                                style={styles.emptyIconGradient}
                            >
                                <MaterialCommunityIcons name="text-box-plus-outline" size={48} color={colors.accentLight} />
                            </LinearGradient>
                        </View>
                        <Text style={styles.emptyText}>No applications yet</Text>
                        <Text style={styles.emptySubtext}>Start your first concession request</Text>
                        <TouchableOpacity
                            style={styles.emptyButton}
                            onPress={() => navigation.navigate('ConcessionForm' as never)}
                            activeOpacity={0.8}
                        >
                            <LinearGradient
                                colors={[colors.accent, colors.primaryDark]}
                                style={styles.emptyButtonGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <MaterialCommunityIcons name="plus" size={18} color="#fff" />
                                <Text style={styles.emptyButtonText}>Start Application</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                ) : (
                    concessions.slice(0, 3).map((app, index) => (
                        <TouchableOpacity
                            key={app.id}
                            activeOpacity={0.85}
                            onPress={() => navigation.navigate('ConcessionsList' as never)}
                        >
                            <RecentAppCard app={app} index={index} />
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>

            <Snackbar
                visible={showSuccessToast}
                onDismiss={() => setShowSuccessToast(false)}
                duration={3000}
                style={styles.snackbar}
                action={{ label: 'OK', onPress: () => setShowSuccessToast(false) }}
            >
                {notificationMessage || 'Application submitted successfully'}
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
        paddingTop: Platform.OS === 'web' ? 28 : 56,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.lg + spacing.sm,
        borderBottomLeftRadius: borderRadius.xxxl,
        borderBottomRightRadius: borderRadius.xxxl,
        overflow: 'hidden',
    },
    headerDecor1: {
        position: 'absolute', top: -50, right: -40,
        width: 180, height: 180, borderRadius: 90,
        backgroundColor: 'rgba(255,255,255,0.06)',
    },
    headerDecor2: {
        position: 'absolute', bottom: -10, left: -50,
        width: 140, height: 140, borderRadius: 70,
        backgroundColor: 'rgba(255,255,255,0.04)',
    },
    headerDecor3: {
        position: 'absolute', top: 60, right: 60,
        width: 50, height: 50, borderRadius: 25,
        backgroundColor: 'rgba(255,255,255,0.03)',
    },
    headerTop: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: spacing.xl,
    },
    greeting: {
        fontSize: 14, color: 'rgba(255,255,255,0.7)', fontWeight: '500',
    },
    userName: {
        fontSize: 28, fontWeight: '800', color: '#FFFFFF',
        letterSpacing: -0.5, marginTop: 2,
    },
    avatarGradient: {
        width: 48, height: 48, borderRadius: 18,
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)',
    },
    avatarText: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },

    // Stats
    statsContainer: { flexDirection: 'row', justifyContent: 'space-between' },
    statCardOuter: { flex: 1, marginHorizontal: 4 },
    statCard: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: borderRadius.xl, padding: spacing.md,
        alignItems: 'center', borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    statIconContainer: {
        width: 34, height: 34, borderRadius: 12,
        justifyContent: 'center', alignItems: 'center',
        marginBottom: spacing.xs,
    },
    statNumber: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
    statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.6)', marginTop: 1, fontWeight: '600' },

    // Content
    content: {
        flex: 1, minHeight: 0,
        ...Platform.select({ web: { overflow: 'auto' as any }, default: {} }),
    },
    scrollContent: {
        paddingTop: spacing.lg, paddingHorizontal: spacing.lg, paddingBottom: 100,
    },

    // Section
    sectionHeader: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: spacing.md,
    },
    sectionHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
    sectionDot: {
        width: 6, height: 6, borderRadius: 3, marginRight: spacing.sm,
    },
    sectionTitle: {
        fontSize: 20, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5,
    },
    seeAllBtn: { flexDirection: 'row', alignItems: 'center' },
    seeAll: { fontSize: 13, fontWeight: '700', color: colors.accent },

    // Grid
    grid: {
        flexDirection: 'row', flexWrap: 'wrap',
        marginHorizontal: -spacing.xs, marginBottom: spacing.xl,
    },
    actionCardWrapper: { width: '50%' as any, padding: spacing.xs },
    actionCard: {
        padding: spacing.lg, borderRadius: borderRadius.xl,
        borderWidth: 1, borderColor: colors.purpleBorder, minHeight: 140,
        backgroundColor: colors.surface, position: 'relative',
        ...Platform.select({
            web: { boxShadow: '0 2px 16px rgba(124,58,237,0.06)' } as any,
            default: { elevation: 3, shadowColor: colors.accent, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 10 },
        }),
    },
    actionIconCircle: {
        width: 48, height: 48, borderRadius: 16,
        justifyContent: 'center', alignItems: 'center', marginBottom: spacing.md,
    },
    actionTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
    actionSubtitle: { fontSize: 12, color: colors.textSecondary, lineHeight: 16 },
    actionArrow: {
        position: 'absolute', bottom: spacing.md, right: spacing.md,
        width: 24, height: 24, borderRadius: 12,
        backgroundColor: colors.surfaceLight, justifyContent: 'center',
        alignItems: 'center',
    },

    // Recent items
    itemCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xl,
        marginBottom: spacing.sm, flexDirection: 'row', overflow: 'hidden',
        borderWidth: 1, borderColor: colors.purpleBorder,
        ...Platform.select({
            web: { boxShadow: '0 2px 10px rgba(124,58,237,0.05)' } as any,
            default: { elevation: 2, shadowColor: colors.accent, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6 },
        }),
    },
    statusBar: { width: 4 },
    itemContent: {
        flex: 1, flexDirection: 'row', alignItems: 'center',
        paddingVertical: spacing.md, paddingHorizontal: spacing.md,
    },
    itemInfo: { flex: 1 },
    itemRouteRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
    itemDot: { width: 6, height: 6, borderRadius: 3, marginRight: 4 },
    itemRoute: { fontSize: 14, fontWeight: '700', color: colors.textPrimary },
    itemMetaRow: { flexDirection: 'row', alignItems: 'center' },
    itemMeta: { fontSize: 12, color: colors.textMuted, marginRight: spacing.sm },
    itemStatusChip: {
        paddingHorizontal: 8, paddingVertical: 2, borderRadius: borderRadius.full,
    },
    itemStatusText: { fontSize: 10, fontWeight: '800' },
    itemRight: { alignItems: 'flex-end' },
    itemDate: { fontSize: 11, color: colors.textMuted, marginBottom: 4 },
    itemChevron: {
        width: 24, height: 24, borderRadius: 12,
        backgroundColor: colors.surfaceLight, justifyContent: 'center', alignItems: 'center',
    },

    // Empty
    loaderWrap: { paddingVertical: 60 },
    emptyContainer: { alignItems: 'center', paddingVertical: 50 },
    emptyIconWrap: { marginBottom: spacing.lg },
    emptyIconGradient: {
        width: 90, height: 90, borderRadius: 45,
        justifyContent: 'center', alignItems: 'center',
    },
    emptyText: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
    emptySubtext: { fontSize: 14, color: colors.textMuted, marginTop: 4, marginBottom: spacing.lg },
    emptyButton: { borderRadius: borderRadius.lg, overflow: 'hidden' },
    emptyButtonGradient: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: spacing.xl, paddingVertical: spacing.md,
    },
    emptyButtonText: { color: '#fff', fontWeight: '700', fontSize: 15, marginLeft: spacing.sm },

    snackbar: { backgroundColor: colors.success, marginBottom: 80 },
})
