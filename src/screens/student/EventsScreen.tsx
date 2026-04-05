import React, { useEffect, useState, useRef, useCallback } from 'react'
import {
    View, StyleSheet, ScrollView, TouchableOpacity, Image,
    RefreshControl, StatusBar, Dimensions, Modal, Animated,
    Platform, Easing
} from 'react-native'
import { Text, ActivityIndicator, Searchbar, IconButton } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'
import { Event } from '../../types'

const { width } = Dimensions.get('window')
const CARD_WIDTH = width - spacing.lg * 2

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
        outputRange: [-CARD_WIDTH, CARD_WIDTH],
    })

    return (
        <View style={[styles.shimmerCard, { opacity: 1 - index * 0.15 }]}>
            <View style={styles.shimmerImageArea}>
                <Animated.View
                    style={[styles.shimmerWave, { transform: [{ translateX }] }]}
                />
            </View>
            <View style={styles.shimmerContent}>
                <View style={styles.shimmerLine} />
                <View style={[styles.shimmerLine, { width: '60%' }]} />
                <View style={styles.shimmerFooterRow}>
                    <View style={[styles.shimmerLine, { width: 80, height: 10 }]} />
                    <View style={[styles.shimmerLine, { width: 60, height: 10 }]} />
                </View>
            </View>
        </View>
    )
}

// ─── Animated Event Card ─────────────────────────────────────────────
function AnimatedEventCard({ event, index, onPress }: { event: Event; index: number; onPress: () => void }) {
    const slideAnim = useRef(new Animated.Value(80)).current
    const opacityAnim = useRef(new Animated.Value(0)).current
    const scaleAnim = useRef(new Animated.Value(0.92)).current

    useEffect(() => {
        Animated.sequence([
            Animated.delay(index * 100),
            Animated.parallel([
                Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }),
                Animated.timing(opacityAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.spring(scaleAnim, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])

    const isUpcoming = event.event_date ? new Date(event.event_date) > new Date() : false
    const isPast = event.event_date ? new Date(event.event_date) < new Date() : false

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return { day: '--', month: '---', time: 'TBD' }
        const d = new Date(dateStr)
        return {
            day: d.getDate().toString().padStart(2, '0'),
            month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
            time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
    }

    const dateInfo = formatDate(event.event_date)

    return (
        <Animated.View
            style={{
                opacity: opacityAnim,
                transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
            }}
        >
            <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
                <View style={styles.eventCard}>
                    {/* Image / Gradient area */}
                    <View style={styles.cardImageWrap}>
                        {event.image_url ? (
                            <Image source={{ uri: event.image_url }} style={styles.cardImage} />
                        ) : (
                            <LinearGradient
                                colors={[colors.primaryLight, colors.accent, colors.primaryDark]}
                                style={styles.cardImageGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            >
                                <View style={styles.gradientPattern}>
                                    <View style={styles.patternCircle1} />
                                    <View style={styles.patternCircle2} />
                                    <View style={styles.patternCircle3} />
                                </View>
                                <MaterialCommunityIcons name="calendar-star" size={44} color="rgba(255,255,255,0.5)" />
                            </LinearGradient>
                        )}

                        {/* Floating date badge */}
                        <View style={styles.floatingDateBadge}>
                            <LinearGradient
                                colors={['#FFFFFF', '#F3F0FF']}
                                style={styles.dateBadgeInner}
                            >
                                <Text style={styles.dateBadgeDay}>{dateInfo.day}</Text>
                                <Text style={styles.dateBadgeMonth}>{dateInfo.month}</Text>
                            </LinearGradient>
                        </View>

                        {/* Status chip */}
                        {isUpcoming && (
                            <View style={styles.statusChip}>
                                <LinearGradient
                                    colors={[colors.success, '#059669']}
                                    style={styles.statusChipInner}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                >
                                    <View style={styles.statusDot} />
                                    <Text style={styles.statusChipText}>Upcoming</Text>
                                </LinearGradient>
                            </View>
                        )}
                        {isPast && (
                            <View style={styles.statusChip}>
                                <View style={[styles.statusChipInner, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
                                    <Text style={styles.statusChipText}>Past Event</Text>
                                </View>
                            </View>
                        )}

                        {/* Bottom gradient overlay */}
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.03)']}
                            style={styles.imageOverlay}
                        />
                    </View>

                    {/* Content area */}
                    <View style={styles.cardContent}>
                        <Text style={styles.eventTitle} numberOfLines={2}>
                            {event.title}
                        </Text>
                        <Text style={styles.eventDescription} numberOfLines={2}>
                            {event.description || 'No description available'}
                        </Text>

                        {/* Footer */}
                        <View style={styles.cardFooter}>
                            <View style={styles.footerLeft}>
                                <View style={styles.footerChip}>
                                    <MaterialCommunityIcons name="clock-outline" size={14} color={colors.accent} />
                                    <Text style={styles.footerChipText}>{dateInfo.time}</Text>
                                </View>
                            </View>
                            <TouchableOpacity style={styles.viewBtn} onPress={onPress}>
                                <Text style={styles.viewBtnText}>Details</Text>
                                <MaterialCommunityIcons name="arrow-right" size={16} color={colors.accent} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>
        </Animated.View>
    )
}

// ─── Event Count Badge ───────────────────────────────────────────────
function EventCountBadge({ count, label, icon, color }: { count: number; label: string; icon: string; color: string }) {
    return (
        <View style={styles.countBadge}>
            <View style={[styles.countIconWrap, { backgroundColor: color + '15' }]}>
                <MaterialCommunityIcons name={icon as any} size={18} color={color} />
            </View>
            <Text style={styles.countNumber}>{count}</Text>
            <Text style={styles.countLabel}>{label}</Text>
        </View>
    )
}

// ─── Main Screen ─────────────────────────────────────────────────────
export default function EventsScreen() {
    const navigation = useNavigation()
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
    const [activeFilter, setActiveFilter] = useState<'all' | 'upcoming' | 'past'>('all')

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

    const fetchEvents = useCallback(async () => {
        try {
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .order('event_date', { ascending: true })

            if (error) {
                console.error('Error fetching events:', error)
            } else {
                setEvents(data || [])
            }
        } catch (e) {
            console.error('Error:', e)
        }
        setLoading(false)
    }, [])

    const onRefresh = async () => {
        setRefreshing(true)
        await fetchEvents()
        setRefreshing(false)
    }

    useEffect(() => {
        fetchEvents()
    }, [fetchEvents])

    const now = new Date()
    const upcomingEvents = events.filter(e => e.event_date && new Date(e.event_date) > now)
    const pastEvents = events.filter(e => e.event_date && new Date(e.event_date) <= now)

    const filteredEvents = events
        .filter(event => {
            if (activeFilter === 'upcoming') return event.event_date && new Date(event.event_date) > now
            if (activeFilter === 'past') return event.event_date && new Date(event.event_date) <= now
            return true
        })
        .filter(event =>
            event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            event.description?.toLowerCase().includes(searchQuery.toLowerCase())
        )

    const openModal = (event: Event) => {
        setSelectedEvent(event)
        Animated.spring(modalAnim, { toValue: 1, friction: 7, useNativeDriver: true }).start()
    }

    const closeModal = () => {
        Animated.timing(modalAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
            setSelectedEvent(null)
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
                    {/* Decorative circles */}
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
                                <Text style={styles.headerTitle}>Campus Events</Text>
                                <Text style={styles.headerSubtitle}>Discover what's happening</Text>
                            </View>
                            <View style={{ width: 40 }} />
                        </View>
                    </Animated.View>

                    {/* Search bar */}
                    <Animated.View style={{
                        opacity: searchBarAnim,
                        transform: [{ scale: searchBarAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
                    }}>
                        <View style={styles.searchWrap}>
                            <Searchbar
                                placeholder="Search events..."
                                onChangeText={setSearchQuery}
                                value={searchQuery}
                                style={styles.searchBar}
                                inputStyle={styles.searchInput}
                                iconColor={colors.accent}
                                placeholderTextColor="rgba(255,255,255,0.4)"
                            />
                        </View>
                    </Animated.View>

                    {/* Stats row */}
                    <Animated.View style={[styles.statsRow, { opacity: badgeFade }]}>
                        <EventCountBadge count={events.length} label="Total" icon="calendar-month" color="#A78BFA" />
                        <EventCountBadge count={upcomingEvents.length} label="Upcoming" icon="calendar-clock" color={colors.success} />
                        <EventCountBadge count={pastEvents.length} label="Past" icon="calendar-check" color={colors.warning} />
                    </Animated.View>
                </LinearGradient>
            </View>

            {/* ─── Filter Tabs ─── */}
            <View style={styles.filterRow}>
                {(['all', 'upcoming', 'past'] as const).map((filter) => (
                    <TouchableOpacity
                        key={filter}
                        onPress={() => setActiveFilter(filter)}
                        style={[
                            styles.filterTab,
                            activeFilter === filter && styles.filterTabActive,
                        ]}
                    >
                        <Text style={[
                            styles.filterTabText,
                            activeFilter === filter && styles.filterTabTextActive,
                        ]}>
                            {filter.charAt(0).toUpperCase() + filter.slice(1)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* ─── Event List ─── */}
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
                        {[0, 1, 2].map(i => <ShimmerCard key={i} index={i} />)}
                    </View>
                ) : filteredEvents.length === 0 ? (
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconWrap}>
                            <LinearGradient
                                colors={[colors.purpleTint, 'rgba(124, 58, 237, 0.03)']}
                                style={styles.emptyIconGradient}
                            >
                                <MaterialCommunityIcons name="calendar-blank-outline" size={56} color={colors.accentLight} />
                            </LinearGradient>
                        </View>
                        <Text style={styles.emptyTitle}>No Events Found</Text>
                        <Text style={styles.emptySubtitle}>
                            {searchQuery ? 'Try a different search term' : 'Check back later for exciting updates!'}
                        </Text>
                    </View>
                ) : (
                    filteredEvents.map((event, index) => (
                        <AnimatedEventCard
                            key={event.id}
                            event={event}
                            index={index}
                            onPress={() => openModal(event)}
                        />
                    ))
                )}
            </ScrollView>

            {/* ─── Event Detail Modal ─── */}
            <Modal
                visible={!!selectedEvent}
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
                        {/* Modal handle */}
                        <View style={styles.modalHandle} />

                        {/* Modal header */}
                        <View style={styles.modalHeader}>
                            <View style={styles.modalTitleWrap}>
                                <Text style={styles.modalTitle} numberOfLines={2}>{selectedEvent?.title}</Text>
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
                            {/* Modal image */}
                            {!!selectedEvent?.image_url && (
                                <View style={styles.modalImageWrap}>
                                    <Image source={{ uri: selectedEvent.image_url }} style={styles.modalImage} />
                                    <LinearGradient
                                        colors={['transparent', 'rgba(0,0,0,0.05)']}
                                        style={StyleSheet.absoluteFill}
                                    />
                                </View>
                            )}

                            {/* Info pills */}
                            <View style={styles.modalInfoRow}>
                                <View style={styles.modalInfoPill}>
                                    <View style={[styles.modalInfoIconWrap, { backgroundColor: colors.accent + '12' }]}>
                                        <MaterialCommunityIcons name="calendar" size={18} color={colors.accent} />
                                    </View>
                                    <View>
                                        <Text style={styles.modalInfoLabel}>Date</Text>
                                        <Text style={styles.modalInfoValue}>
                                            {selectedEvent?.event_date
                                                ? new Date(selectedEvent.event_date).toLocaleDateString(undefined, { weekday: 'short', month: 'long', day: 'numeric' })
                                                : 'TBD'}
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.modalInfoPill}>
                                    <View style={[styles.modalInfoIconWrap, { backgroundColor: colors.success + '12' }]}>
                                        <MaterialCommunityIcons name="clock-outline" size={18} color={colors.success} />
                                    </View>
                                    <View>
                                        <Text style={styles.modalInfoLabel}>Time</Text>
                                        <Text style={styles.modalInfoValue}>
                                            {selectedEvent?.event_date
                                                ? new Date(selectedEvent.event_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                                : 'TBD'}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            {/* Description */}
                            <View style={styles.modalDescriptionWrap}>
                                <Text style={styles.modalDescriptionLabel}>About this event</Text>
                                <Text style={styles.modalDescription}>
                                    {selectedEvent?.description || 'No additional details available for this event.'}
                                </Text>
                            </View>
                        </ScrollView>

                        {/* Bottom action */}
                        <TouchableOpacity onPress={closeModal} activeOpacity={0.85} style={styles.modalActionBtn}>
                            <LinearGradient
                                colors={[colors.accent, colors.primaryDark]}
                                style={styles.modalActionBtnGradient}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                            >
                                <MaterialCommunityIcons name="arrow-left" size={18} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={styles.modalActionBtnText}>Back to Events</Text>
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
        position: 'absolute', top: '30%', left: -60,
        width: 240, height: 240, borderRadius: 120,
        backgroundColor: colors.pinkSurface,
        opacity: 0.35, transform: [{ scale: 1.4 }],
    },
    backgroundBlob2: {
        position: 'absolute', bottom: '15%', right: -80,
        width: 300, height: 300, borderRadius: 150,
        backgroundColor: colors.purpleTint,
        opacity: 0.25, transform: [{ scale: 1.1 }],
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

    // ── Stats row ──
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    countBadge: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.08)',
        marginHorizontal: 4,
        paddingVertical: spacing.sm + 2,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    countIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 4,
    },
    countNumber: {
        fontSize: 18,
        fontWeight: '800',
        color: '#FFFFFF',
    },
    countLabel: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.55)',
        marginTop: 1,
    },

    // ── Filter Tabs ──
    filterRow: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: spacing.sm,
    },
    filterTab: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        marginRight: spacing.sm,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    filterTabActive: {
        backgroundColor: colors.accent,
        borderColor: colors.accent,
    },
    filterTabText: {
        fontSize: 13,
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
        marginBottom: spacing.lg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    shimmerImageArea: {
        height: 160,
        backgroundColor: colors.surfaceLight,
        overflow: 'hidden',
    },
    shimmerWave: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(124, 58, 237, 0.04)',
        width: '50%',
    },
    shimmerContent: {
        padding: spacing.lg,
    },
    shimmerLine: {
        height: 14,
        backgroundColor: colors.surfaceLight,
        borderRadius: 7,
        marginBottom: spacing.sm,
        width: '80%',
    },
    shimmerFooterRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: spacing.md,
    },

    // ── Event Card ──
    eventCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        marginBottom: spacing.lg,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: colors.purpleBorder,
        ...Platform.select({
            web: {
                boxShadow: '0 4px 20px rgba(124, 58, 237, 0.08), 0 1px 3px rgba(0,0,0,0.04)',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            } as any,
            default: {
                elevation: 4,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 16,
            },
        }),
    },
    cardImageWrap: {
        height: 170,
        overflow: 'hidden',
        position: 'relative',
    },
    cardImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    cardImageGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    gradientPattern: {
        ...StyleSheet.absoluteFillObject,
    },
    patternCircle1: {
        position: 'absolute',
        top: -20,
        right: -20,
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    patternCircle2: {
        position: 'absolute',
        bottom: -10,
        left: 20,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.06)',
    },
    patternCircle3: {
        position: 'absolute',
        top: 30,
        left: '50%' as any,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.05)',
    },
    imageOverlay: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 40,
    },

    // ── Date Badge ──
    floatingDateBadge: {
        position: 'absolute',
        top: spacing.md,
        left: spacing.md,
        borderRadius: borderRadius.md,
        overflow: 'hidden',
        ...Platform.select({
            web: { boxShadow: '0 4px 12px rgba(0,0,0,0.12)' } as any,
            default: { elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 8 },
        }),
    },
    dateBadgeInner: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        alignItems: 'center',
        minWidth: 52,
    },
    dateBadgeDay: {
        fontSize: 20,
        fontWeight: '900',
        color: colors.primaryDark,
        lineHeight: 22,
    },
    dateBadgeMonth: {
        fontSize: 10,
        fontWeight: '700',
        color: colors.accent,
        letterSpacing: 1,
    },

    // ── Status Chip ──
    statusChip: {
        position: 'absolute',
        top: spacing.md,
        right: spacing.md,
        borderRadius: borderRadius.full,
        overflow: 'hidden',
    },
    statusChipInner: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
        paddingVertical: 5,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#fff',
        marginRight: 6,
    },
    statusChipText: {
        fontSize: 11,
        fontWeight: '700',
        color: '#fff',
        letterSpacing: 0.3,
    },

    // ── Card content ──
    cardContent: {
        padding: spacing.lg,
    },
    eventTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: colors.textPrimary,
        letterSpacing: -0.3,
        lineHeight: 24,
    },
    eventDescription: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: spacing.xs + 2,
        lineHeight: 20,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: spacing.md,
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.purpleBorder,
    },
    footerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    footerChip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.purpleTint,
        paddingHorizontal: spacing.sm + 2,
        paddingVertical: 4,
        borderRadius: borderRadius.full,
    },
    footerChipText: {
        fontSize: 12,
        color: colors.accent,
        fontWeight: '600',
        marginLeft: 4,
    },
    viewBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.purpleTint,
        paddingHorizontal: spacing.md,
        paddingVertical: 6,
        borderRadius: borderRadius.full,
    },
    viewBtnText: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.accent,
        marginRight: 4,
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
    modalImageWrap: {
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        marginBottom: spacing.lg,
    },
    modalImage: {
        width: '100%',
        height: 200,
    },
    modalInfoRow: {
        flexDirection: 'row',
        marginBottom: spacing.lg,
        gap: spacing.sm,
    },
    modalInfoPill: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceLight,
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    modalInfoIconWrap: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.sm,
    },
    modalInfoLabel: {
        fontSize: 11,
        color: colors.textMuted,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    modalInfoValue: {
        fontSize: 14,
        color: colors.textPrimary,
        fontWeight: '700',
        marginTop: 1,
    },
    modalDescriptionWrap: {
        backgroundColor: colors.surfaceLight,
        padding: spacing.lg,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    modalDescriptionLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: spacing.sm,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    modalDescription: {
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
