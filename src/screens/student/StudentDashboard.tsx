import React, { useEffect, useState, useCallback, useRef } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions, StatusBar, Animated, Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Text, ActivityIndicator, Snackbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'
import { Concession } from '../../types'

const { width } = Dimensions.get('window')
const APPROVAL_NOTIFICATION_KEY = 'student_approved_concession_notified_ids'
const EVENT_NOTIFICATION_KEY = 'student_event_notified_ids'
const NOTICE_NOTIFICATION_KEY = 'student_notice_notified_ids'

function StatCard({ icon, count, label, color, delay }: any) {
    const anim = useRef(new Animated.Value(0)).current
    useEffect(() => {
        Animated.sequence([
            Animated.delay(delay || 0),
            Animated.spring(anim, { toValue: 1, friction: 6, useNativeDriver: true }),
        ]).start()
    }, [])
    return (
        <Animated.View style={[styles.statCardOuter, { opacity: anim, transform: [{ scale: anim }] }]}>
            <View style={styles.statCard}>
                <View style={[styles.statIconWrap, { backgroundColor: color + '22' }]}>
                    <MaterialCommunityIcons name={icon} size={17} color={color} />
                </View>
                <Text style={styles.statNum}>{count}</Text>
                <Text style={styles.statLabel}>{label}</Text>
            </View>
        </Animated.View>
    )
}

function ServiceCard({ icon, title, subtitle, color, onPress, delay }: any) {
    const anim = useRef(new Animated.Value(0)).current
    const slide = useRef(new Animated.Value(30)).current
    useEffect(() => {
        Animated.sequence([
            Animated.delay(delay || 0),
            Animated.parallel([
                Animated.spring(slide, { toValue: 0, friction: 7, useNativeDriver: true }),
                Animated.timing(anim, { toValue: 1, duration: 350, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])
    return (
        <Animated.View style={[styles.serviceCardWrap, { opacity: anim, transform: [{ translateY: slide }] }]}>
            <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={styles.serviceCard}>
                <View style={[styles.serviceIconWrap, { backgroundColor: color + '10' }]}>
                    <MaterialCommunityIcons name={icon} size={24} color={color} />
                </View>
                <Text style={styles.serviceTitle}>{title}</Text>
                <Text style={styles.serviceSub}>{subtitle}</Text>
                <View style={[styles.serviceArrow, { backgroundColor: color + '0D' }]}>
                    <MaterialCommunityIcons name="arrow-right" size={13} color={color} />
                </View>
            </TouchableOpacity>
        </Animated.View>
    )
}

function AppCard({ app, index }: { app: Concession; index: number }) {
    const anim = useRef(new Animated.Value(0)).current
    const slide = useRef(new Animated.Value(20)).current
    useEffect(() => {
        Animated.sequence([
            Animated.delay(index * 80 + 500),
            Animated.parallel([
                Animated.spring(slide, { toValue: 0, friction: 7, useNativeDriver: true }),
                Animated.timing(anim, { toValue: 1, duration: 300, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])
    const sc: Record<string, any> = {
        approved: { color: colors.success, label: 'Approved', icon: 'check-circle' },
        collected: { color: colors.info, label: 'Collected', icon: 'check-all' },
        rejected: { color: colors.error, label: 'Rejected', icon: 'close-circle' },
        pending: { color: colors.warning, label: 'Pending', icon: 'clock-outline' },
    }
    const s = sc[app.status] || sc.pending
    return (
        <Animated.View style={{ opacity: anim, transform: [{ translateY: slide }] }}>
            <View style={styles.appCard}>
                <View style={[styles.appAccent, { backgroundColor: s.color }]} />
                <View style={styles.appBody}>
                    <View style={styles.appTop}>
                        <View style={styles.appRouteRow}>
                            <View style={styles.appChip}>
                                <MaterialCommunityIcons name="train" size={11} color={colors.primary} />
                                <Text style={styles.appStation}>{app.from_station}</Text>
                            </View>
                            <MaterialCommunityIcons name="arrow-right" size={12} color={colors.textMuted} style={{ marginHorizontal: 4 }} />
                            <View style={styles.appChip}>
                                <MaterialCommunityIcons name="map-marker" size={11} color={colors.success} />
                                <Text style={styles.appStation}>{app.to_station}</Text>
                            </View>
                        </View>
                        <Text style={styles.appDate}>
                            {new Date(app.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </Text>
                    </View>
                    <View style={styles.appBottom}>
                        <Text style={styles.appMeta}>{app.class_type} • {app.duration}</Text>
                        <View style={[styles.appBadge, { backgroundColor: s.color + '14' }]}>
                            <MaterialCommunityIcons name={s.icon} size={10} color={s.color} />
                            <Text style={[styles.appBadgeText, { color: s.color }]}>{s.label}</Text>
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
    const [showToast, setShowToast] = useState(false)
    const [toastMsg, setToastMsg] = useState('')

    const hFade = useRef(new Animated.Value(0)).current
    const hSlide = useRef(new Animated.Value(-20)).current

    const getNotifiedIds = useCallback(async () => {
        try {
            const raw = await AsyncStorage.getItem(APPROVAL_NOTIFICATION_KEY)
            return raw ? (JSON.parse(raw) as string[]) : []
        } catch {
            return []
        }
    }, [])

    const setNotifiedIds = useCallback(async (ids: string[]) => {
        await AsyncStorage.setItem(APPROVAL_NOTIFICATION_KEY, JSON.stringify(ids))
    }, [])

    const getEntityNotifiedIds = useCallback(async (key: string) => {
        try {
            const raw = await AsyncStorage.getItem(key)
            return raw ? (JSON.parse(raw) as string[]) : []
        } catch {
            return []
        }
    }, [])

    const setEntityNotifiedIds = useCallback(async (key: string, ids: string[]) => {
        const unique = Array.from(new Set(ids)).slice(-100)
        await AsyncStorage.setItem(key, JSON.stringify(unique))
    }, [])

    const notifyIfNewEntity = useCallback(async (key: string, id: string, message: string) => {
        if (!id) return
        const ids = await getEntityNotifiedIds(key)
        if (ids.includes(id)) return
        setToastMsg(message)
        setShowToast(true)
        await setEntityNotifiedIds(key, [...ids, id])
    }, [getEntityNotifiedIds, setEntityNotifiedIds])

    const checkLatestAnnouncements = useCallback(async () => {
        try {
            const [{ data: latestEvent }, { data: latestNotice }] = await Promise.all([
                supabase.from('events').select('id,title').order('created_at', { ascending: false }).limit(1).maybeSingle(),
                supabase.from('notices').select('id,title').order('created_at', { ascending: false }).limit(1).maybeSingle(),
            ])

            if (latestEvent?.id) {
                const eventIds = await getEntityNotifiedIds(EVENT_NOTIFICATION_KEY)
                if (!eventIds.includes(latestEvent.id)) {
                    setToastMsg(`New event: ${latestEvent.title || 'Campus event posted'}`)
                    setShowToast(true)
                    await setEntityNotifiedIds(EVENT_NOTIFICATION_KEY, [...eventIds, latestEvent.id])
                    return
                }
            }

            if (latestNotice?.id) {
                const noticeIds = await getEntityNotifiedIds(NOTICE_NOTIFICATION_KEY)
                if (!noticeIds.includes(latestNotice.id)) {
                    setToastMsg(`New notice: ${latestNotice.title || 'College update posted'}`)
                    setShowToast(true)
                    await setEntityNotifiedIds(NOTICE_NOTIFICATION_KEY, [...noticeIds, latestNotice.id])
                }
            }
        } catch (e) {
            console.error('Announcement notification check failed:', e)
        }
    }, [getEntityNotifiedIds, setEntityNotifiedIds])

    const notifyForApprovedConcessions = useCallback(async (apps: Concession[]) => {
        const approvedApps = apps.filter((app) => app.status === 'approved')
        if (!approvedApps.length) return

        const notifiedIds = await getNotifiedIds()
        const newlyApproved = approvedApps.find((app) => !notifiedIds.includes(app.id))
        if (!newlyApproved) return

        setToastMsg('Your concession request has been approved.')
        setShowToast(true)
        await setNotifiedIds([...notifiedIds, newlyApproved.id])
    }, [getNotifiedIds, setNotifiedIds])
    useEffect(() => {
        Animated.parallel([
            Animated.timing(hFade, { toValue: 1, duration: 500, useNativeDriver: true }),
            Animated.spring(hSlide, { toValue: 0, friction: 8, useNativeDriver: true }),
        ]).start()
    }, [])

    const fetchConcessions = useCallback(async () => {
        if (!user?.id) return
        try {
            const { data } = await supabase.from('concessions').select('*').eq('student_id', user.id).order('created_at', { ascending: false })
            const rows = data || []
            setConcessions(rows)
            await notifyForApprovedConcessions(rows)
        } catch (e) { console.error(e) }
        finally { setLoading(false) }
    }, [user?.id, notifyForApprovedConcessions])

    useFocusEffect(useCallback(() => {
        fetchConcessions()
        checkLatestAnnouncements()
    }, [fetchConcessions, checkLatestAnnouncements]))

    useEffect(() => {
        if (!user?.id) return
        const ch = supabase.channel('student-updates')
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'concessions', filter: `student_id=eq.${user.id}` }, (p) => {
                if (p.new && p.old && p.new.status !== p.old.status) {
                    if (p.new.status === 'approved') {
                        getNotifiedIds().then((ids) => {
                            if (!ids.includes(p.new.id)) {
                                setToastMsg('Your concession request has been approved.')
                                setShowToast(true)
                                setNotifiedIds([...ids, p.new.id])
                            }
                        })
                    }
                }
                fetchConcessions()
            })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'events' }, (p) => {
                if (!p.new?.id) return
                notifyIfNewEntity(EVENT_NOTIFICATION_KEY, p.new.id, `New event: ${p.new.title || 'Campus event posted'}`)
            })
            .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notices' }, (p) => {
                if (!p.new?.id) return
                notifyIfNewEntity(NOTICE_NOTIFICATION_KEY, p.new.id, `New notice: ${p.new.title || 'College update posted'}`)
            }).subscribe()
        return () => { supabase.removeChannel(ch) }
    }, [user?.id, fetchConcessions, getNotifiedIds, setNotifiedIds, notifyIfNewEntity])

    useEffect(() => {
        if ((route.params as any)?.submitted) {
            setToastMsg('Application submitted successfully')
            setShowToast(true)
            navigation.setParams({ submitted: false } as any)
        }
    }, [(route.params as any)?.submitted])

    const onRefresh = async () => { setRefreshing(true); await fetchConcessions(); setRefreshing(false) }

    const pending = concessions.filter(a => a.status === 'pending').length
    const approved = concessions.filter(a => a.status === 'approved').length
    const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening' }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            <View style={styles.headerWrap}>
                <LinearGradient colors={gradients.header as [string, string, ...string[]]} style={styles.header} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }}>
                    <View style={styles.headerDecor1} />
                    <View style={styles.headerDecor2} />

                    <Animated.View style={{ opacity: hFade, transform: [{ translateY: hSlide }] }}>
                        <View style={styles.headerTop}>
                            <View>
                                <Text style={styles.greetText}>{greeting()} 👋</Text>
                                <Text style={styles.nameText}>{profile?.full_name?.split(' ')[0] || 'Student'}</Text>
                            </View>
                            <TouchableOpacity onPress={() => navigation.navigate('Profile' as never)} activeOpacity={0.85}>
                                <View style={styles.avatarWrap}>
                                    <LinearGradient colors={['#C9BEFF', '#8494FF']} style={styles.avatarGrad}>
                                        <Text style={styles.avatarLetter}>{(profile?.full_name || 'S').charAt(0).toUpperCase()}</Text>
                                    </LinearGradient>
                                    <View style={styles.onlineDot} />
                                </View>
                            </TouchableOpacity>
                        </View>

                        {/* Stats */}
                        <View style={styles.statsRow}>
                            <StatCard icon="clock-outline" count={pending} label="Pending" color={colors.warning} delay={200} />
                            <StatCard icon="check-decagram" count={approved} label="Approved" color={colors.success} delay={350} />
                            <StatCard icon="layers-outline" count={concessions.length} label="Total" color="#FFFFFF" delay={500} />
                        </View>
                    </Animated.View>
                </LinearGradient>
            </View>

            <ScrollView
                style={styles.content} contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} progressBackgroundColor={colors.surface} />}
            >
                {/* Services */}
                <View style={styles.secRow}>
                    <View style={styles.secLeft}>
                        <View style={[styles.secDot, { backgroundColor: colors.primary }]} />
                        <Text style={styles.secTitle}>Services</Text>
                    </View>
                </View>

                <View style={styles.grid}>
                    <ServiceCard icon="ticket-percent-outline" title="New Request" subtitle="Apply Concession" color={colors.primary} onPress={() => navigation.navigate('ConcessionForm' as never)} delay={300} />
                    <ServiceCard icon="calendar-month-outline" title="Events" subtitle="Campus Activities" color="#FF8A65" onPress={() => navigation.navigate('Events' as never)} delay={420} />
                    <ServiceCard icon="bell-ring-outline" title="Notices" subtitle="College Updates" color={colors.info} onPress={() => navigation.navigate('Notices' as never)} delay={540} />
                    <ServiceCard icon="card-account-details-outline" title="Digital ID" subtitle="Your Identity" color={colors.success} onPress={() => navigation.navigate('DigitalIDCard' as never)} delay={660} />
                </View>

                {/* Recent */}
                <View style={styles.secRow}>
                    <View style={styles.secLeft}>
                        <View style={[styles.secDot, { backgroundColor: colors.accentPink }]} />
                        <Text style={styles.secTitle}>Recent Activity</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.navigate('ConcessionsList' as never)} style={styles.seeAllBtn}>
                        <Text style={styles.seeAllText}>View All</Text>
                        <MaterialCommunityIcons name="chevron-right" size={16} color={colors.primary} />
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <View style={styles.loaderWrap}><ActivityIndicator color={colors.primary} size="large" /></View>
                ) : concessions.length === 0 ? (
                    <View style={styles.emptyWrap}>
                        <View style={styles.emptyIcon}>
                            <MaterialCommunityIcons name="text-box-plus-outline" size={44} color={colors.primary} />
                        </View>
                        <Text style={styles.emptyTitle}>No applications yet</Text>
                        <Text style={styles.emptySub}>Start your first concession request</Text>
                        <TouchableOpacity style={styles.emptyBtn} onPress={() => navigation.navigate('ConcessionForm' as never)} activeOpacity={0.85}>
                            <LinearGradient colors={gradients.accent as [string, string]} style={styles.emptyBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                                <MaterialCommunityIcons name="plus" size={18} color="#fff" />
                                <Text style={styles.emptyBtnText}>Start Application</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                ) : (
                    concessions.slice(0, 3).map((app, i) => (
                        <TouchableOpacity key={app.id} activeOpacity={0.85} onPress={() => navigation.navigate('ConcessionsList' as never)}>
                            <AppCard app={app} index={i} />
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>

            <Snackbar visible={showToast} onDismiss={() => setShowToast(false)} duration={3000} style={styles.snackbar} action={{ label: 'OK', onPress: () => setShowToast(false) }}>
                {toastMsg || 'Success'}
            </Snackbar>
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
        paddingTop: Platform.OS === 'web' ? 28 : 56,
        paddingHorizontal: spacing.lg, paddingBottom: spacing.lg + 4,
        borderBottomLeftRadius: borderRadius.xxxl, borderBottomRightRadius: borderRadius.xxxl, overflow: 'hidden',
    },
    headerDecor1: { position: 'absolute', top: -30, right: -40, width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(201,190,255,0.12)' },
    headerDecor2: { position: 'absolute', bottom: -16, left: -30, width: 110, height: 110, borderRadius: 55, backgroundColor: 'rgba(255,219,253,0.10)' },

    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xl },
    greetText: { fontSize: 14, color: colors.textOnDarkMuted, fontWeight: '500' },
    nameText: { fontSize: 28, fontWeight: '800', color: colors.textOnDark, letterSpacing: -0.5, marginTop: 2 },
    avatarWrap: { position: 'relative' },
    avatarGrad: {
        width: 48, height: 48, borderRadius: 17, justifyContent: 'center', alignItems: 'center',
        borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.20)',
    },
    avatarLetter: { fontSize: 20, fontWeight: '800', color: '#FFFFFF' },
    onlineDot: {
        position: 'absolute', bottom: 0, right: 0, width: 14, height: 14, borderRadius: 7,
        backgroundColor: colors.success, borderWidth: 2.5, borderColor: colors.primary,
    },

    // Stats
    statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
    statCardOuter: { flex: 1, marginHorizontal: 3 },
    statCard: {
        backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: borderRadius.xl, padding: spacing.md,
        alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)',
    },
    statIconWrap: { width: 32, height: 32, borderRadius: 11, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
    statNum: { fontSize: 22, fontWeight: '800', color: '#FFFFFF' },
    statLabel: { fontSize: 10, color: colors.textOnDarkMuted, fontWeight: '600', marginTop: 1 },

    // Content
    content: { flex: 1, minHeight: 0, ...Platform.select({ web: { overflow: 'auto' as any }, default: {} }) },
    scroll: { paddingTop: spacing.lg, paddingHorizontal: spacing.lg, paddingBottom: 100 },

    // Section
    secRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
    secLeft: { flexDirection: 'row', alignItems: 'center' },
    secDot: { width: 4, height: 18, borderRadius: 2, marginRight: spacing.sm },
    secTitle: { fontSize: 19, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.3 },
    seeAllBtn: { flexDirection: 'row', alignItems: 'center' },
    seeAllText: { fontSize: 13, fontWeight: '700', color: colors.primary },

    // Grid
    grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4, marginBottom: spacing.xl },
    serviceCardWrap: { width: '50%' as any, padding: 4 },
    serviceCard: {
        padding: spacing.lg, borderRadius: borderRadius.xl, minHeight: 140, position: 'relative',
        backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border,
        ...Platform.select({
            web: { boxShadow: '0 2px 14px rgba(99,103,255,0.05)' } as any,
            default: { elevation: 2, shadowColor: colors.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 10 },
        }),
    },
    serviceIconWrap: { width: 46, height: 46, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: spacing.sm },
    serviceTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginBottom: 1 },
    serviceSub: { fontSize: 12, color: colors.textSecondary, lineHeight: 16 },
    serviceArrow: {
        position: 'absolute', bottom: spacing.md, right: spacing.md,
        width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center',
    },

    // App cards
    appCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xl, marginBottom: spacing.sm,
        flexDirection: 'row', overflow: 'hidden', borderWidth: 1.5, borderColor: colors.border,
        ...Platform.select({
            web: { boxShadow: '0 2px 10px rgba(99,103,255,0.04)' } as any,
            default: { elevation: 2, shadowColor: colors.primary, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8 },
        }),
    },
    appAccent: { width: 4 },
    appBody: { flex: 1, paddingVertical: spacing.md, paddingHorizontal: spacing.md },
    appTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
    appRouteRow: { flexDirection: 'row', alignItems: 'center' },
    appChip: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceLight,
        paddingHorizontal: 7, paddingVertical: 3, borderRadius: borderRadius.sm,
    },
    appStation: { fontSize: 12, fontWeight: '700', color: colors.textPrimary, marginLeft: 3 },
    appDate: { fontSize: 11, color: colors.textMuted },
    appBottom: { flexDirection: 'row', alignItems: 'center' },
    appMeta: { fontSize: 12, color: colors.textMuted, marginRight: spacing.sm },
    appBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 7, paddingVertical: 2, borderRadius: borderRadius.full },
    appBadgeText: { fontSize: 10, fontWeight: '800', marginLeft: 3 },

    // Empty
    loaderWrap: { paddingVertical: 60 },
    emptyWrap: { alignItems: 'center', paddingVertical: 50 },
    emptyIcon: {
        width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(99,103,255,0.08)',
        justifyContent: 'center', alignItems: 'center', marginBottom: spacing.lg,
    },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.textPrimary },
    emptySub: { fontSize: 14, color: colors.textMuted, marginTop: 4, marginBottom: spacing.lg },
    emptyBtn: { borderRadius: borderRadius.lg, overflow: 'hidden' },
    emptyBtnGrad: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
    emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15, marginLeft: spacing.sm },

    snackbar: { backgroundColor: colors.primary, marginBottom: 80 },
})
