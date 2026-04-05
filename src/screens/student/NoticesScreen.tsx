import React, { useEffect, useState, useRef } from 'react'
import {
    View, StyleSheet, ScrollView, TouchableOpacity,
    RefreshControl, StatusBar, Modal, Animated,
    Platform, Easing, Dimensions
} from 'react-native'
import { Text, ActivityIndicator, Searchbar, IconButton } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'

const { width } = Dimensions.get('window')

interface Notice {
    id: string
    title: string
    content: string
    priority: string
    created_at: string
}

// ─── Shimmer Loading Placeholder ─────────────────────────────────────
function ShimmerCard({ index }: { index: number }) {
    const shimmerAnim = useRef(new Animated.Value(0)).current

    useEffect(() => {
        Animated.loop(
            Animated.timing(shimmerAnim, {
                toValue: 1,
                duration: 1500,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        ).start()
    }, [])

    const translateX = shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-width, width],
    })

    return (
        <View style={[styles.shimmerCard, { opacity: 1 - index * 0.15 }]}>
            <View style={styles.shimmerContent}>
                <View style={styles.shimmerHeaderRow}>
                    <View style={[styles.shimmerLine, { width: 50, height: 4 }]} />
                    <View style={[styles.shimmerLine, { width: 70, height: 10 }]} />
                </View>
                <View style={styles.shimmerLine} />
                <View style={[styles.shimmerLine, { width: '70%' }]} />
                <View style={[styles.shimmerLine, { width: '50%', marginTop: spacing.md }]} />
            </View>
            <Animated.View
                style={[styles.shimmerWave, { transform: [{ translateX }] }]}
            />
        </View>
    )
}

// ─── Animated Notice Card ────────────────────────────────────────────
function AnimatedNoticeCard({
    notice, index, onPress, getPriorityColor, getPriorityIcon
}: {
    notice: Notice; index: number; onPress: () => void;
    getPriorityColor: (p: string) => string;
    getPriorityIcon: (p: string) => string;
}) {
    const slideAnim = useRef(new Animated.Value(60)).current
    const opacityAnim = useRef(new Animated.Value(0)).current
    const scaleAnim = useRef(new Animated.Value(0.95)).current

    useEffect(() => {
        Animated.sequence([
            Animated.delay(index * 90),
            Animated.parallel([
                Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }),
                Animated.timing(opacityAnim, { toValue: 1, duration: 450, useNativeDriver: true }),
                Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])

    const priorityColor = getPriorityColor(notice.priority)
    const daysAgo = Math.floor((Date.now() - new Date(notice.created_at).getTime()) / 86400000)
    const timeLabel = daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo}d ago`
    const isNew = daysAgo <= 1

    return (
        <Animated.View style={{
            opacity: opacityAnim,
            transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
        }}>
            <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
                <View style={styles.noticeCard}>
                    {/* Left accent bar */}
                    <LinearGradient
                        colors={[priorityColor, priorityColor + '80']}
                        style={styles.accentBar}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0, y: 1 }}
                    />

                    <View style={styles.noticeContent}>
                        {/* Top row: priority + date */}
                        <View style={styles.noticeTopRow}>
                            <View style={[styles.priorityBadge, { backgroundColor: priorityColor + '12' }]}>
                                <MaterialCommunityIcons
                                    name={getPriorityIcon(notice.priority) as any}
                                    size={12}
                                    color={priorityColor}
                                />
                                <Text style={[styles.priorityBadgeText, { color: priorityColor }]}>
                                    {notice.priority.toUpperCase()}
                                </Text>
                            </View>
                            <View style={styles.dateChip}>
                                {isNew && <View style={[styles.newDot, { backgroundColor: colors.success }]} />}
                                <Text style={styles.dateChipText}>{timeLabel}</Text>
                            </View>
                        </View>

                        {/* Title */}
                        <Text style={styles.noticeTitle} numberOfLines={2}>{notice.title}</Text>

                        {/* Content preview */}
                        <Text style={styles.noticeBrief} numberOfLines={2}>{notice.content}</Text>

                        {/* Footer */}
                        <View style={styles.noticeFooter}>
                            <View style={styles.footerDateWrap}>
                                <MaterialCommunityIcons name="clock-outline" size={13} color={colors.textMuted} />
                                <Text style={styles.footerDate}>
                                    {new Date(notice.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                </Text>
                            </View>
                            <View style={styles.readMoreBtn}>
                                <Text style={styles.readMoreText}>Read more</Text>
                                <MaterialCommunityIcons name="chevron-right" size={14} color={colors.accent} />
                            </View>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    )
}

// ─── Main Screen ─────────────────────────────────────────────────────
export default function NoticesScreen() {
    const navigation = useNavigation()
    const [notices, setNotices] = useState<Notice[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null)
    const [activeFilter, setActiveFilter] = useState<'all' | 'urgent' | 'high' | 'normal'>('all')

    const headerFade = useRef(new Animated.Value(0)).current
    const headerSlide = useRef(new Animated.Value(-30)).current
    const searchBarAnim = useRef(new Animated.Value(0)).current
    const badgeFade = useRef(new Animated.Value(0)).current
    const modalAnim = useRef(new Animated.Value(0)).current

    useEffect(() => {
        Animated.stagger(150, [
            Animated.parallel([
                Animated.timing(headerFade, { toValue: 1, duration: 600, useNativeDriver: true }),
                Animated.spring(headerSlide, { toValue: 0, friction: 8, useNativeDriver: true }),
            ]),
            Animated.spring(searchBarAnim, { toValue: 1, friction: 7, useNativeDriver: true }),
            Animated.timing(badgeFade, { toValue: 1, duration: 400, useNativeDriver: true }),
        ]).start()
    }, [])

    const fetchNotices = async () => {
        try {
            const { data, error } = await supabase
                .from('notices')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Error fetching notices:', error)
            } else {
                setNotices(data || [])
            }
        } catch (e) {
            console.error('Error:', e)
        }
        setLoading(false)
    }

    const onRefresh = async () => {
        setRefreshing(true)
        await fetchNotices()
        setRefreshing(false)
    }

    useEffect(() => {
        fetchNotices()
    }, [])

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'urgent': return colors.error
            case 'high': return colors.warning
            default: return colors.accent
        }
    }

    const getPriorityIcon = (priority: string) => {
        switch (priority) {
            case 'urgent': return 'alert-circle'
            case 'high': return 'alert'
            default: return 'information'
        }
    }

    const urgentCount = notices.filter(n => n.priority === 'urgent').length
    const highCount = notices.filter(n => n.priority === 'high').length

    const filteredNotices = notices
        .filter(n => {
            if (activeFilter === 'all') return true
            return n.priority === activeFilter
        })
        .filter(notice =>
            notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            notice.content.toLowerCase().includes(searchQuery.toLowerCase())
        )

    const openModal = (notice: Notice) => {
        setSelectedNotice(notice)
        Animated.spring(modalAnim, { toValue: 1, friction: 7, useNativeDriver: true }).start()
    }

    const closeModal = () => {
        Animated.timing(modalAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
            setSelectedNotice(null)
        })
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* ─── Decorative Blobs ─── */}
            <View style={styles.backgroundBlob1} />
            <View style={styles.backgroundBlob2} />

            {/* ─── Premium Header ─── */}
            <View style={styles.headerWrap}>
                <LinearGradient
                    colors={gradients.header as [string, string, ...string[]]}
                    style={styles.header}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                >
                    {/* Decorative shapes */}
                    <View style={styles.headerDecor1} />
                    <View style={styles.headerDecor2} />

                    <Animated.View style={{ opacity: headerFade, transform: [{ translateY: headerSlide }] }}>
                        <View style={styles.headerRow}>
                            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                                <View style={styles.backCircle}>
                                    <MaterialCommunityIcons name="arrow-left" size={20} color="#FFFFFF" />
                                </View>
                            </TouchableOpacity>

                            <View style={styles.headerCenter}>
                                <Text style={styles.headerTitle}>College Notices</Text>
                                <Text style={styles.headerSubtitle}>Stay updated with announcements</Text>
                            </View>
                            <View style={{ width: 40 }} />
                        </View>
                    </Animated.View>

                    {/* Search */}
                    <Animated.View style={{
                        opacity: searchBarAnim,
                        transform: [{ scale: searchBarAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
                    }}>
                        <View style={styles.searchWrap}>
                            <Searchbar
                                placeholder="Search notices..."
                                onChangeText={setSearchQuery}
                                value={searchQuery}
                                style={styles.searchBar}
                                inputStyle={styles.searchInput}
                                iconColor={colors.accent}
                                placeholderTextColor="rgba(255,255,255,0.4)"
                            />
                        </View>
                    </Animated.View>

                    {/* Quick stats */}
                    <Animated.View style={[styles.statsRow, { opacity: badgeFade }]}>
                        <View style={styles.statChip}>
                            <View style={[styles.statDot, { backgroundColor: '#A78BFA' }]} />
                            <Text style={styles.statChipText}>{notices.length} Total</Text>
                        </View>
                        {urgentCount > 0 && (
                            <View style={[styles.statChip, { backgroundColor: 'rgba(239,68,68,0.15)' }]}>
                                <View style={[styles.statDot, { backgroundColor: colors.error }]} />
                                <Text style={[styles.statChipText, { color: '#FCA5A5' }]}>{urgentCount} Urgent</Text>
                            </View>
                        )}
                        {highCount > 0 && (
                            <View style={[styles.statChip, { backgroundColor: 'rgba(245,158,11,0.15)' }]}>
                                <View style={[styles.statDot, { backgroundColor: colors.warning }]} />
                                <Text style={[styles.statChipText, { color: '#FCD34D' }]}>{highCount} High</Text>
                            </View>
                        )}
                    </Animated.View>
                </LinearGradient>
            </View>

            {/* ─── Filter Tabs ─── */}
            <View style={styles.filterRow}>
                {(['all', 'urgent', 'high', 'normal'] as const).map((filter) => {
                    const filterColors: Record<string, string> = {
                        all: colors.accent,
                        urgent: colors.error,
                        high: colors.warning,
                        normal: colors.accent,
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

            {/* ─── Notice List ─── */}
            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                nestedScrollEnabled={true}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.accent}
                        colors={[colors.accent]}
                        progressBackgroundColor={colors.surface}
                    />
                }
            >
                {loading ? (
                    <View>
                        {[0, 1, 2, 3].map(i => <ShimmerCard key={i} index={i} />)}
                    </View>
                ) : filteredNotices.length === 0 ? (
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconWrap}>
                            <LinearGradient
                                colors={[colors.purpleTint, 'rgba(124, 58, 237, 0.03)']}
                                style={styles.emptyIconGradient}
                            >
                                <MaterialCommunityIcons name="bell-off-outline" size={56} color={colors.accentLight} />
                            </LinearGradient>
                        </View>
                        <Text style={styles.emptyTitle}>No Notices Found</Text>
                        <Text style={styles.emptySubtitle}>
                            {searchQuery ? 'Try a different search term' : 'Stay tuned for important college updates.'}
                        </Text>
                    </View>
                ) : (
                    filteredNotices.map((notice, index) => (
                        <AnimatedNoticeCard
                            key={notice.id}
                            notice={notice}
                            index={index}
                            onPress={() => openModal(notice)}
                            getPriorityColor={getPriorityColor}
                            getPriorityIcon={getPriorityIcon}
                        />
                    ))
                )}
            </ScrollView>

            {/* ─── Notice Detail Modal ─── */}
            <Modal
                visible={!!selectedNotice}
                transparent
                animationType="none"
                onRequestClose={closeModal}
            >
                <View style={styles.modalOverlay}>
                    <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={closeModal} />
                    <Animated.View style={[
                        styles.modalContent,
                        {
                            transform: [{
                                translateY: modalAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: [600, 0],
                                }),
                            }],
                        },
                    ]}>
                        {/* Handle */}
                        <View style={styles.modalHandle} />

                        {/* Header */}
                        <View style={styles.modalHeader}>
                            <View style={styles.modalTitleWrap}>
                                <Text style={styles.modalTitle} numberOfLines={3}>{selectedNotice?.title}</Text>
                            </View>
                            <TouchableOpacity onPress={closeModal} style={styles.modalCloseBtn}>
                                <LinearGradient
                                    colors={[colors.purpleTint, 'rgba(124,58,237,0.15)']}
                                    style={styles.modalCloseBtnInner}
                                >
                                    <MaterialCommunityIcons name="close" size={20} color={colors.accent} />
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            style={styles.modalScroll}
                            showsVerticalScrollIndicator={false}
                            bounces={false}
                        >
                            {/* Priority + Date row */}
                            <View style={styles.modalMetaRow}>
                                <View style={[
                                    styles.modalPriorityPill,
                                    { backgroundColor: getPriorityColor(selectedNotice?.priority || 'normal') + '15' }
                                ]}>
                                    <MaterialCommunityIcons
                                        name={getPriorityIcon(selectedNotice?.priority || 'normal') as any}
                                        size={14}
                                        color={getPriorityColor(selectedNotice?.priority || 'normal')}
                                    />
                                    <Text style={[
                                        styles.modalPriorityText,
                                        { color: getPriorityColor(selectedNotice?.priority || 'normal') }
                                    ]}>
                                        {(selectedNotice?.priority || 'normal').toUpperCase()} PRIORITY
                                    </Text>
                                </View>
                                <View style={styles.modalDatePill}>
                                    <MaterialCommunityIcons name="calendar-outline" size={14} color={colors.textMuted} />
                                    <Text style={styles.modalDateText}>
                                        {selectedNotice ? new Date(selectedNotice.created_at).toLocaleDateString(undefined, {
                                            weekday: 'short', month: 'long', day: 'numeric', year: 'numeric'
                                        }) : ''}
                                    </Text>
                                </View>
                            </View>

                            {/* Content */}
                            <View style={styles.modalContentWrap}>
                                <Text style={styles.modalContentLabel}>Full Notice</Text>
                                <Text style={styles.modalFullContent}>
                                    {selectedNotice?.content}
                                </Text>
                            </View>
                        </ScrollView>

                        {/* Action */}
                        <TouchableOpacity onPress={closeModal} activeOpacity={0.85} style={styles.modalActionBtn}>
                            <LinearGradient
                                colors={[colors.accent, colors.primaryDark]}
                                style={styles.modalActionBtnGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <MaterialCommunityIcons name="check" size={18} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={styles.modalActionBtnText}>Got it</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </Modal>
        </View>
    )
}

// ─── Styles ──────────────────────────────────────────────────────────
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        ...Platform.select({
            web: { height: '100vh' as any, overflow: 'hidden' as any },
            default: {},
        }),
    },

    // ── Header ──
    headerWrap: {
        flexShrink: 0,
    },
    header: {
        paddingTop: Platform.OS === 'web' ? 24 : 56,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.lg,
        borderBottomLeftRadius: borderRadius.xxxl,
        borderBottomRightRadius: borderRadius.xxxl,
        overflow: 'hidden',
    },
    headerDecor1: {
        position: 'absolute', top: -30, right: -40,
        width: 200, height: 200, borderRadius: 100,
        backgroundColor: 'rgba(255,219,253,0.15)',
    },
    headerDecor2: {
        position: 'absolute', bottom: -50, left: -20,
        width: 140, height: 140, borderRadius: 70,
        backgroundColor: 'rgba(201,190,255,0.12)',
    },
    backgroundBlob1: {
        position: 'absolute', top: '25%', left: -60,
        width: 240, height: 240, borderRadius: 120,
        backgroundColor: colors.pinkSurface,
        opacity: 0.35, transform: [{ scale: 1.5 }],
    },
    backgroundBlob2: {
        position: 'absolute', bottom: '20%', right: -80,
        width: 300, height: 300, borderRadius: 150,
        backgroundColor: colors.purpleTint,
        opacity: 0.25, transform: [{ scale: 1.2 }],
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: spacing.lg,
    },
    backButton: {},
    backCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.12)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
    },
    headerCenter: {
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.6)',
        marginTop: 2,
    },

    // ── Search ──
    searchWrap: {
        marginBottom: spacing.md,
    },
    searchBar: {
        backgroundColor: 'rgba(255,255,255,0.12)',
        elevation: 0,
        borderRadius: borderRadius.xl,
        height: 48,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        ...Platform.select({
            web: { boxShadow: 'none' as any },
            default: {},
        }),
    },
    searchInput: {
        fontSize: 14,
        color: '#FFFFFF',
    },

    // ── Stats ──
    statsRow: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    statChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: spacing.md,
        paddingVertical: 6,
        borderRadius: borderRadius.full,
    },
    statDot: {
        width: 7,
        height: 7,
        borderRadius: 4,
        marginRight: 6,
    },
    statChipText: {
        fontSize: 12,
        fontWeight: '700',
        color: 'rgba(255,255,255,0.8)',
    },

    // ── Filter Tabs ──
    filterRow: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.sm,
    },
    filterTab: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        marginRight: spacing.sm,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    filterTabText: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textSecondary,
    },
    filterTabTextActive: {
        color: '#FFFFFF',
    },

    // ── Content / Scrolling ──
    content: {
        flex: 1,
        minHeight: 0,
        ...Platform.select({
            web: { overflow: 'auto' as any },
            default: {},
        }),
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: 120,
    },

    // ── Shimmer ──
    shimmerCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        marginBottom: spacing.md,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.purpleBorder,
        position: 'relative',
    },
    shimmerContent: {
        padding: spacing.lg,
    },
    shimmerHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.md,
    },
    shimmerLine: {
        height: 14,
        backgroundColor: colors.surfaceLight,
        borderRadius: 7,
        marginBottom: spacing.sm,
        width: '80%' as any,
    },
    shimmerWave: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(124, 58, 237, 0.03)',
        width: '40%',
    },

    // ── Notice Card ──
    noticeCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        marginBottom: spacing.md,
        flexDirection: 'row',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.purpleBorder,
        ...Platform.select({
            web: {
                boxShadow: '0 2px 16px rgba(124, 58, 237, 0.06), 0 1px 3px rgba(0,0,0,0.03)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            } as any,
            default: {
                elevation: 3,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: 0.08,
                shadowRadius: 12,
            },
        }),
    },
    accentBar: {
        width: 4,
    },
    noticeContent: {
        flex: 1,
        padding: spacing.lg,
    },
    noticeTopRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    priorityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.sm + 2,
        paddingVertical: 3,
        borderRadius: borderRadius.full,
    },
    priorityBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        marginLeft: 4,
        letterSpacing: 0.5,
    },
    dateChip: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    newDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        marginRight: 5,
    },
    dateChipText: {
        fontSize: 11,
        color: colors.textMuted,
        fontWeight: '600',
    },
    noticeTitle: {
        fontSize: 17,
        fontWeight: '800',
        color: colors.textPrimary,
        letterSpacing: -0.3,
        lineHeight: 23,
        marginBottom: spacing.xs,
    },
    noticeBrief: {
        fontSize: 13,
        color: colors.textSecondary,
        lineHeight: 19,
    },
    noticeFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: spacing.md,
        paddingTop: spacing.sm + 2,
        borderTopWidth: 1,
        borderTopColor: colors.purpleBorder,
    },
    footerDateWrap: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    footerDate: {
        fontSize: 11,
        color: colors.textMuted,
        marginLeft: 4,
    },
    readMoreBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.purpleTint,
        paddingHorizontal: spacing.md,
        paddingVertical: 4,
        borderRadius: borderRadius.full,
    },
    readMoreText: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.accent,
        marginRight: 2,
    },

    // ── Empty State ──
    emptyState: {
        alignItems: 'center',
        paddingVertical: 80,
    },
    emptyIconWrap: {
        marginBottom: spacing.lg,
    },
    emptyIconGradient: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: colors.textPrimary,
    },
    emptySubtitle: {
        fontSize: 14,
        color: colors.textMuted,
        marginTop: spacing.xs,
        textAlign: 'center',
        maxWidth: 260,
    },

    // ── Modal ──
    modalOverlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    modalBackdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(30, 10, 60, 0.55)',
    },
    modalContent: {
        backgroundColor: colors.surface,
        borderTopLeftRadius: borderRadius.xxxl,
        borderTopRightRadius: borderRadius.xxxl,
        paddingHorizontal: spacing.xl,
        paddingTop: spacing.md,
        paddingBottom: Platform.OS === 'ios' ? 40 : spacing.xl,
        maxHeight: '88%',
    },
    modalHandle: {
        width: 40,
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.purpleBorder,
        alignSelf: 'center',
        marginBottom: spacing.lg,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.lg,
    },
    modalTitleWrap: {
        flex: 1,
        marginRight: spacing.md,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: colors.textPrimary,
        letterSpacing: -0.5,
        lineHeight: 30,
    },
    modalCloseBtn: {
        borderRadius: borderRadius.full,
        overflow: 'hidden',
    },
    modalCloseBtnInner: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalScroll: {
        marginBottom: spacing.lg,
    },
    modalMetaRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
        marginBottom: spacing.lg,
    },
    modalPriorityPill: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: 6,
        borderRadius: borderRadius.full,
    },
    modalPriorityText: {
        fontSize: 11,
        fontWeight: '800',
        marginLeft: 6,
        letterSpacing: 0.5,
    },
    modalDatePill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceLight,
        paddingHorizontal: spacing.md,
        paddingVertical: 6,
        borderRadius: borderRadius.full,
    },
    modalDateText: {
        fontSize: 12,
        color: colors.textSecondary,
        fontWeight: '600',
        marginLeft: 6,
    },
    modalContentWrap: {
        backgroundColor: colors.surfaceLight,
        padding: spacing.lg,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    modalContentLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: spacing.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    modalFullContent: {
        fontSize: 15,
        lineHeight: 24,
        color: colors.textSecondary,
    },
    modalActionBtn: {
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
    },
    modalActionBtnGradient: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 15,
    },
    modalActionBtnText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 16,
    },
})
