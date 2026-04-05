import React, { useEffect, useState, useCallback, useRef } from 'react'
import {
    View, StyleSheet, ScrollView, TouchableOpacity,
    RefreshControl, StatusBar, Animated, Platform, Easing, Dimensions
} from 'react-native'
import { Text, ActivityIndicator } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius } from '../../constants/theme'
import { Concession } from '../../types'

const { width } = Dimensions.get('window')

function StatusBadge({ status }: { status: string }) {
    const getStatusStyle = () => {
        switch (status) {
            case 'approved': return { bg: colors.success, icon: 'check-circle', text: 'Approved' }
            case 'rejected': return { bg: colors.error, icon: 'close-circle', text: 'Rejected' }
            case 'collected': return { bg: colors.primary, icon: 'check-all', text: 'Collected' }
            default: return { bg: colors.warning, icon: 'clock-outline', text: 'Pending' }
        }
    }
    const style = getStatusStyle()
    return (
        <View style={[styles.statusBadge, { backgroundColor: style.bg + '15' }]}>
            <MaterialCommunityIcons name={style.icon as any} size={13} color={style.bg} />
            <Text style={[styles.statusText, { color: style.bg }]}>{style.text}</Text>
        </View>
    )
}

function AnimatedAppCard({ app, index }: { app: Concession; index: number }) {
    const slideAnim = useRef(new Animated.Value(60)).current
    const opacityAnim = useRef(new Animated.Value(0)).current
    const scaleAnim = useRef(new Animated.Value(0.95)).current

    useEffect(() => {
        Animated.sequence([
            Animated.delay(index * 80),
            Animated.parallel([
                Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }),
                Animated.timing(opacityAnim, { toValue: 1, duration: 450, useNativeDriver: true }),
                Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])

    const daysAgo = Math.floor((Date.now() - new Date(app.created_at).getTime()) / 86400000)
    const timeLabel = daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo}d ago`

    // Extract collection room from remarks
    let collectionRoom = app.collection_room
    if (!collectionRoom && app.remarks?.includes('Collect from:')) {
        const parts = app.remarks.split('Collect from:')
        if (parts.length > 1) collectionRoom = parts[1].trim()
    }

    const statusColor =
        app.status === 'approved' ? colors.success :
            app.status === 'rejected' ? colors.error :
                app.status === 'collected' ? colors.primary : colors.warning

    return (
        <Animated.View style={{
            opacity: opacityAnim,
            transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
        }}>
            <View style={styles.applicationCard}>
                {/* Left accent bar */}
                <LinearGradient
                    colors={[statusColor, statusColor + '60']}
                    style={styles.accentBar}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                />

                <View style={styles.cardInner}>
                    {/* Top row */}
                    <View style={styles.cardTopRow}>
                        <View style={styles.routeWrap}>
                            <View style={styles.routeFromTo}>
                                <View style={[styles.routeDot, { backgroundColor: colors.accent }]} />
                                <Text style={styles.stationText}>{app.from_station}</Text>
                            </View>
                            <View style={styles.routeArrow}>
                                <View style={styles.routeDash} />
                                <MaterialCommunityIcons name="chevron-right" size={16} color={colors.textMuted} />
                                <View style={styles.routeDash} />
                            </View>
                            <View style={styles.routeFromTo}>
                                <View style={[styles.routeDot, { backgroundColor: colors.success }]} />
                                <Text style={styles.stationText}>{app.to_station}</Text>
                            </View>
                        </View>
                        <StatusBadge status={app.status} />
                    </View>

                    {/* Details chips */}
                    <View style={styles.detailsRow}>
                        <View style={styles.detailChip}>
                            <MaterialCommunityIcons name="train" size={13} color={colors.accent} />
                            <Text style={styles.detailChipText}>{app.class_type}</Text>
                        </View>
                        <View style={styles.detailChip}>
                            <MaterialCommunityIcons name="calendar-range" size={13} color={colors.warning} />
                            <Text style={styles.detailChipText}>{app.duration}</Text>
                        </View>
                        {app.railway_line && (
                            <View style={styles.detailChip}>
                                <MaterialCommunityIcons name="map-marker-path" size={13} color={colors.primaryLight} />
                                <Text style={styles.detailChipText}>{app.railway_line}</Text>
                            </View>
                        )}
                    </View>

                    {/* Footer */}
                    <View style={styles.cardFooter}>
                        <View style={styles.footerDateWrap}>
                            <MaterialCommunityIcons name="clock-outline" size={13} color={colors.textMuted} />
                            <Text style={styles.footerDate}>
                                {new Date(app.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                            </Text>
                            <Text style={styles.footerTimeAgo}>• {timeLabel}</Text>
                        </View>
                    </View>

                    {/* Remarks / Collection info */}
                    {(collectionRoom || (app.remarks && !app.remarks.includes('Collected at:'))) && (
                        <View style={styles.remarksSection}>
                            {!!collectionRoom && (
                                <View style={styles.remarkRow}>
                                    <View style={[styles.remarkIcon, { backgroundColor: colors.success + '12' }]}>
                                        <MaterialCommunityIcons name="office-building" size={14} color={colors.success} />
                                    </View>
                                    <Text style={styles.remarkText}>
                                        <Text style={{ fontWeight: '700' }}>Collect from: </Text>
                                        {collectionRoom}
                                    </Text>
                                </View>
                            )}
                            {!!app.timeslot && app.status === 'approved' && (
                                <View style={styles.remarkRow}>
                                    <View style={[styles.remarkIcon, { backgroundColor: colors.accent + '12' }]}>
                                        <MaterialCommunityIcons name="clock-outline" size={14} color={colors.accent} />
                                    </View>
                                    <Text style={styles.remarkText}>
                                        <Text style={{ fontWeight: '700' }}>Timeslot: </Text>
                                        {app.timeslot}
                                    </Text>
                                </View>
                            )}
                            {app.remarks && !app.remarks.includes('Collected at:') && !app.remarks.includes('Collect from:') && (
                                <View style={styles.remarkRow}>
                                    <View style={[styles.remarkIcon, {
                                        backgroundColor: app.status === 'rejected' ? colors.error + '12' : colors.textMuted + '12'
                                    }]}>
                                        <MaterialCommunityIcons
                                            name={app.status === 'rejected' ? 'alert-circle' : 'information'}
                                            size={14}
                                            color={app.status === 'rejected' ? colors.error : colors.textMuted}
                                        />
                                    </View>
                                    <Text style={styles.remarkText}>{app.remarks}</Text>
                                </View>
                            )}
                        </View>
                    )}
                </View>
            </View>
        </Animated.View>
    )
}

// Shimmer placeholder
function ShimmerCard({ index }: { index: number }) {
    const shimmerAnim = useRef(new Animated.Value(0)).current
    useEffect(() => {
        Animated.loop(
            Animated.timing(shimmerAnim, { toValue: 1, duration: 1500, easing: Easing.linear, useNativeDriver: true })
        ).start()
    }, [])
    return (
        <View style={[styles.shimmerCard, { opacity: 1 - index * 0.15 }]}>
            <View style={styles.shimmerContent}>
                <View style={styles.shimmerLine} />
                <View style={[styles.shimmerLine, { width: '50%' }]} />
                <View style={styles.shimmerFooterRow}>
                    <View style={[styles.shimmerLine, { width: 70, height: 10 }]} />
                    <View style={[styles.shimmerLine, { width: 50, height: 10 }]} />
                </View>
            </View>
        </View>
    )
}

export default function ConcessionsListScreen() {
    const navigation = useNavigation()
    const { user } = useAuthStore()
    const [concessions, setConcessions] = useState<Concession[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')

    const headerFade = useRef(new Animated.Value(0)).current
    const headerSlide = useRef(new Animated.Value(-30)).current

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
            console.error('Error fetching concessions:', e)
        }
        setLoading(false)
    }, [user?.id])

    const onRefresh = async () => {
        setRefreshing(true)
        await fetchConcessions()
        setRefreshing(false)
    }

    useEffect(() => { fetchConcessions() }, [fetchConcessions])

    const pendingCount = concessions.filter(a => a.status === 'pending').length
    const approvedCount = concessions.filter(a => a.status === 'approved').length

    const filteredConcessions = concessions.filter(c => {
        if (activeFilter === 'all') return true
        return c.status === activeFilter
    })

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.headerWrap}>
                <LinearGradient
                    colors={[colors.primary, colors.primaryDark, '#3D40B8']}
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
                                <Text style={styles.headerTitle}>My Applications</Text>
                                <Text style={styles.headerSubtitle}>{concessions.length} total applications</Text>
                            </View>
                            <View style={{ width: 40 }} />
                        </View>

                        {/* Stats */}
                        <View style={styles.statsRow}>
                            <View style={styles.statChip}>
                                <Text style={styles.statNumber}>{pendingCount}</Text>
                                <Text style={styles.statLabel}>Pending</Text>
                            </View>
                            <View style={styles.statChip}>
                                <Text style={styles.statNumber}>{approvedCount}</Text>
                                <Text style={styles.statLabel}>Approved</Text>
                            </View>
                            <View style={styles.statChip}>
                                <Text style={styles.statNumber}>{concessions.length}</Text>
                                <Text style={styles.statLabel}>Total</Text>
                            </View>
                        </View>
                    </Animated.View>
                </LinearGradient>
            </View>

            {/* Filter Tabs */}
            <View style={styles.filterRow}>
                {(['all', 'pending', 'approved', 'rejected'] as const).map((filter) => {
                    const filterColors: Record<string, string> = {
                        all: colors.accent, pending: colors.warning,
                        approved: colors.success, rejected: colors.error,
                    }
                    return (
                        <TouchableOpacity
                            key={filter}
                            onPress={() => setActiveFilter(filter)}
                            style={[
                                styles.filterTab,
                                activeFilter === filter && {
                                    backgroundColor: filterColors[filter],
                                    borderColor: filterColors[filter],
                                },
                            ]}
                        >
                            <Text style={[
                                styles.filterTabText,
                                activeFilter === filter && styles.filterTabTextActive,
                            ]}>
                                {filter.charAt(0).toUpperCase() + filter.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    )
                })}
            </View>

            {/* List */}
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
                {loading ? (
                    <View>{[0, 1, 2, 3].map(i => <ShimmerCard key={i} index={i} />)}</View>
                ) : filteredConcessions.length === 0 ? (
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconWrap}>
                            <LinearGradient
                                colors={[colors.purpleTint, 'rgba(124,58,237,0.03)']}
                                style={styles.emptyIconGradient}
                            >
                                <MaterialCommunityIcons name="ticket-outline" size={56} color={colors.accentLight} />
                            </LinearGradient>
                        </View>
                        <Text style={styles.emptyTitle}>No Applications Found</Text>
                        <Text style={styles.emptySubtitle}>
                            {activeFilter !== 'all'
                                ? `No ${activeFilter} applications`
                                : 'Your submitted concession applications will appear here.'}
                        </Text>
                    </View>
                ) : (
                    filteredConcessions.map((app, index) => (
                        <AnimatedAppCard key={app.id} app={app} index={index} />
                    ))
                )}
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

    // Stats
    statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
    statChip: {
        flex: 1, alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.08)',
        marginHorizontal: 4, paddingVertical: spacing.sm + 2,
        borderRadius: borderRadius.lg,
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    },
    statNumber: { fontSize: 18, fontWeight: '800', color: '#FFFFFF' },
    statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 1 },

    // Filters
    filterRow: {
        flexDirection: 'row', paddingHorizontal: spacing.lg,
        paddingTop: spacing.md, paddingBottom: spacing.sm,
    },
    filterTab: {
        paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
        borderRadius: borderRadius.full, marginRight: spacing.sm,
        backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.purpleBorder,
    },
    filterTabText: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
    filterTabTextActive: { color: '#FFFFFF' },

    // Content
    content: {
        flex: 1, minHeight: 0,
        ...Platform.select({ web: { overflow: 'auto' as any }, default: {} }),
    },
    scrollContent: { padding: spacing.lg, paddingBottom: 120 },

    // Shimmer
    shimmerCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xl,
        marginBottom: spacing.md, borderWidth: 1, borderColor: colors.purpleBorder,
    },
    shimmerContent: { padding: spacing.lg },
    shimmerLine: {
        height: 14, backgroundColor: colors.surfaceLight,
        borderRadius: 7, marginBottom: spacing.sm, width: '80%' as any,
    },
    shimmerFooterRow: {
        flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md,
    },

    // Application card
    applicationCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xl,
        marginBottom: spacing.md, flexDirection: 'row', overflow: 'hidden',
        borderWidth: 1, borderColor: colors.purpleBorder,
        ...Platform.select({
            web: { boxShadow: '0 2px 16px rgba(124,58,237,0.06)' } as any,
            default: { elevation: 3, shadowColor: colors.accent, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.08, shadowRadius: 12 },
        }),
    },
    accentBar: { width: 4 },
    cardInner: { flex: 1, padding: spacing.lg },

    // Card top
    cardTopRow: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'flex-start', marginBottom: spacing.md,
    },
    routeWrap: { flex: 1, flexDirection: 'row', alignItems: 'center' },
    routeFromTo: { flexDirection: 'row', alignItems: 'center' },
    routeDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
    stationText: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
    routeArrow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 6 },
    routeDash: { width: 8, height: 1.5, backgroundColor: colors.purpleBorder },

    // Status badge
    statusBadge: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: spacing.sm + 2, paddingVertical: 4,
        borderRadius: borderRadius.full,
    },
    statusText: { fontSize: 11, fontWeight: '800', marginLeft: 4 },

    // Details
    detailsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.md },
    detailChip: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.surfaceLight, paddingHorizontal: spacing.sm + 2,
        paddingVertical: 4, borderRadius: borderRadius.full,
    },
    detailChipText: { fontSize: 12, color: colors.textSecondary, fontWeight: '600', marginLeft: 4 },

    // Footer
    cardFooter: {
        flexDirection: 'row', alignItems: 'center',
        paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.purpleBorder,
    },
    footerDateWrap: { flexDirection: 'row', alignItems: 'center' },
    footerDate: { fontSize: 12, color: colors.textMuted, marginLeft: 4 },
    footerTimeAgo: { fontSize: 12, color: colors.textMuted, marginLeft: 6 },

    // Remarks
    remarksSection: {
        marginTop: spacing.md, padding: spacing.md,
        backgroundColor: colors.surfaceLight, borderRadius: borderRadius.lg,
    },
    remarkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
    remarkIcon: {
        width: 28, height: 28, borderRadius: 14,
        justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm,
    },
    remarkText: { fontSize: 13, color: colors.textSecondary, flex: 1 },

    // Empty
    emptyState: { alignItems: 'center', paddingVertical: 80 },
    emptyIconWrap: { marginBottom: spacing.lg },
    emptyIconGradient: {
        width: 100, height: 100, borderRadius: 50,
        justifyContent: 'center', alignItems: 'center',
    },
    emptyTitle: { fontSize: 20, fontWeight: '800', color: colors.textPrimary },
    emptySubtitle: {
        fontSize: 14, color: colors.textMuted, marginTop: spacing.xs,
        textAlign: 'center', maxWidth: 260,
    },
})
