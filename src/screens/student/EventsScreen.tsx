import React, { useEffect, useState } from 'react'
import {
    View,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    RefreshControl,
    StatusBar,
    Modal,
    TextInput,
    Platform,
    SafeAreaView,
} from 'react-native'
import { Text, ActivityIndicator } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { supabase } from '../../services/supabase'
import { Event } from '../../types'

// ─── Colour tokens ────────────────────────────────────────────────────────────
const C = {
    headerTop:   '#0A0720',
    headerMid:   '#1A0E5C',
    headerBot:   '#3726CC',
    accent:      '#6C5CE7',
    accentLight: '#9D95FF',
    accentPale:  '#ECEAFF',
    success:     '#00B37A',
    successPale: '#CCFFE8',
    bg:          '#F0EFF8',
    surface:     '#FFFFFF',
    border:      '#E2E0F0',
    borderLight: '#EFEEF8',
    text:        '#100D2C',
    textSub:     '#42406A',
    textMuted:   '#9A97BC',
}

// ─────────────────────────────────────────────────────────────────────────────
// EventCard
// ─────────────────────────────────────────────────────────────────────────────
function EventCard({ event, onPress }: { event: Event; onPress: () => void }) {
    const d      = event.event_date ? new Date(event.event_date) : null
    const day    = d?.toLocaleDateString('en-US', { day: 'numeric' })
    const month  = d?.toLocaleDateString('en-US', { month: 'short' })
    const time   = d?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    const isPast = d ? d < new Date() : false

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.87}
            style={[styles.card, isPast && { opacity: 0.6 }]}
        >
            {/* Image */}
            <View style={styles.cardImgWrap}>
                {event.image_url ? (
                    <Image source={{ uri: event.image_url }} style={styles.cardImg} resizeMode="cover" />
                ) : (
                    <View style={styles.cardImgEmpty}>
                        <MaterialCommunityIcons name="calendar-star" size={46} color={C.accent + '30'} />
                    </View>
                )}
                <LinearGradient
                    colors={['rgba(0,0,0,0.3)', 'transparent']}
                    style={StyleSheet.absoluteFillObject}
                    start={{ x: 0, y: 0 }} end={{ x: 0, y: 0.5 }}
                    pointerEvents="none"
                />
                <View style={styles.dateBadge}>
                    <Text style={styles.dateBadgeDay}>{day ?? '—'}</Text>
                    <Text style={styles.dateBadgeMon}>{month ?? '—'}</Text>
                </View>
                {isPast && (
                    <View style={styles.pastTag}>
                        <Text style={styles.pastTagTxt}>PAST</Text>
                    </View>
                )}
            </View>

            {/* Content */}
            <View style={styles.cardBody}>
                <Text style={styles.cardTitle} numberOfLines={2}>{event.title}</Text>
                <Text style={styles.cardDesc}  numberOfLines={2}>{event.description}</Text>
                <View style={styles.cardFooter}>
                    {time ? (
                        <View style={styles.timeChip}>
                            <MaterialCommunityIcons name="clock-outline" size={12} color={C.accent} />
                            <Text style={styles.timeChipTxt}>{time}</Text>
                        </View>
                    ) : <View />}
                    <View style={styles.detailRow}>
                        <Text style={styles.detailTxt}>Details</Text>
                        <MaterialCommunityIcons name="chevron-right" size={15} color={C.accent} />
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    )
}

// ─────────────────────────────────────────────────────────────────────────────
// EventsScreen
// ─────────────────────────────────────────────────────────────────────────────
export default function EventsScreen() {
    const navigation = useNavigation<any>()
    const [events, setEvents]               = useState<Event[]>([])
    const [loading, setLoading]             = useState(true)
    const [refreshing, setRefreshing]       = useState(false)
    const [searchQuery, setSearchQuery]     = useState('')
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

    const fetchData = async () => {
        try {
            const { data } = await supabase
                .from('events').select('*').order('event_date', { ascending: true })
            setEvents(data || [])
        } catch (e) { console.error(e) }
        finally { setLoading(false) }
    }

    const onRefresh = async () => { setRefreshing(true); await fetchData(); setRefreshing(false) }
    useEffect(() => { fetchData() }, [])

    const q        = searchQuery.toLowerCase()
    const filtered = events.filter(
        e => e.title.toLowerCase().includes(q) || (e.description?.toLowerCase() ?? '').includes(q)
    )
    const now      = new Date()
    const upcoming = filtered.filter(e => !e.event_date || new Date(e.event_date) >= now)
    const past     = filtered.filter(e => e.event_date && new Date(e.event_date) < now)

    return (
        // flex:1 root — crucial for scroll to work
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={C.headerTop} />

            {/* ══════════════ HEADER ══════════════ */}
            <LinearGradient
                colors={[C.headerTop, C.headerMid, C.headerBot]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
                <SafeAreaView>
                    <View style={styles.headerContent}>
                        {/* Nav row */}
                        <View style={styles.navRow}>
                            <TouchableOpacity
                                style={styles.iconBtn}
                                onPress={() => navigation.goBack()}
                                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                                activeOpacity={0.75}
                            >
                                <MaterialCommunityIcons name="arrow-left" size={20} color="#FFF" />
                            </TouchableOpacity>

                            <View style={styles.navCenter}>
                                <Text style={styles.navTitle}>Campus Events</Text>
                                <Text style={styles.navSub}>
                                    {upcoming.length} upcoming · {past.length} past
                                </Text>
                            </View>

                            {/* Invisible spacer = centred title */}
                            <View style={[styles.iconBtn, { opacity: 0 }]} pointerEvents="none" />
                        </View>

                        {/* Search bar */}
                        <View style={styles.searchBar}>
                            <MaterialCommunityIcons name="magnify" size={18} color={C.textMuted} />
                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search events…"
                                placeholderTextColor={C.textMuted}
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                returnKeyType="search"
                                clearButtonMode="while-editing"
                            />
                            {searchQuery.length > 0 && Platform.OS === 'android' && (
                                <TouchableOpacity
                                    onPress={() => setSearchQuery('')}
                                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                >
                                    <MaterialCommunityIcons name="close-circle" size={17} color={C.textMuted} />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            {/* ══════════════ BODY ══════════════
                This View MUST have flex:1 so ScrollView
                can fill the remaining screen height.       */}
            <View style={styles.body}>
                {loading ? (
                    <View style={styles.centred}>
                        <ActivityIndicator color={C.accent} size="large" />
                        <Text style={styles.loadingTxt}>Loading events…</Text>
                    </View>
                ) : filtered.length === 0 ? (
                    <View style={styles.centred}>
                        <View style={styles.emptyIconWrap}>
                            <MaterialCommunityIcons name="calendar-blank-outline" size={38} color={C.accent} />
                        </View>
                        <Text style={styles.emptyTitle}>No events found</Text>
                        <Text style={styles.emptySub}>
                            {searchQuery ? 'Try a different search term' : 'Check back later for campus updates'}
                        </Text>
                    </View>
                ) : (
                    <ScrollView
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                tintColor={C.accent}
                                colors={[C.accent]}
                            />
                        }
                    >
                        {upcoming.length > 0 && <>
                            <SectionLabel icon="lightning-bolt" label="Upcoming"    count={upcoming.length} color={C.accent}    bg={C.accentPale} />
                            {upcoming.map(e => <EventCard key={e.id} event={e} onPress={() => setSelectedEvent(e)} />)}
                        </>}

                        {past.length > 0 && <>
                            <SectionLabel
                                icon="history" label="Past Events" count={past.length}
                                color={C.textMuted} bg="#EBEBF5"
                                style={{ marginTop: upcoming.length > 0 ? 8 : 0 }}
                            />
                            {past.map(e => <EventCard key={e.id} event={e} onPress={() => setSelectedEvent(e)} />)}
                        </>}
                    </ScrollView>
                )}
            </View>

            {/* ══════════════ DETAIL SHEET ══════════════ */}
            <Modal
                visible={!!selectedEvent}
                transparent
                animationType="slide"
                onRequestClose={() => setSelectedEvent(null)}
            >
                <TouchableOpacity
                    style={styles.backdrop}
                    activeOpacity={1}
                    onPress={() => setSelectedEvent(null)}
                />
                <View style={styles.sheet}>
                    <View style={styles.sheetHandle} />

                    {selectedEvent?.image_url ? (
                        <Image source={{ uri: selectedEvent.image_url }} style={styles.sheetHero} resizeMode="cover" />
                    ) : (
                        <View style={[styles.sheetHero, styles.sheetHeroEmpty]}>
                            <MaterialCommunityIcons name="calendar-star" size={56} color={C.accent + '40'} />
                        </View>
                    )}

                    <ScrollView style={styles.sheetScroll} contentContainerStyle={styles.sheetScrollContent} showsVerticalScrollIndicator={false}>
                        <View style={styles.sheetTitleRow}>
                            <Text style={styles.sheetTitle} numberOfLines={3}>{selectedEvent?.title}</Text>
                            <TouchableOpacity style={styles.sheetCloseBtn} onPress={() => setSelectedEvent(null)}>
                                <MaterialCommunityIcons name="close" size={18} color={C.textSub} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.sheetMetaRow}>
                            <MetaChip
                                icon="calendar-outline" label="Date"
                                value={selectedEvent?.event_date
                                    ? new Date(selectedEvent.event_date).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
                                    : 'TBD'}
                                iconBg={C.accentPale} iconColor={C.accent}
                            />
                            <MetaChip
                                icon="clock-outline" label="Time"
                                value={selectedEvent?.event_date
                                    ? new Date(selectedEvent.event_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                    : 'TBD'}
                                iconBg={C.successPale} iconColor={C.success}
                            />
                        </View>

                        <View style={styles.sheetDivider} />
                        <Text style={styles.sheetDesc}>{selectedEvent?.description}</Text>
                    </ScrollView>

                    <View style={styles.sheetFooter}>
                        <TouchableOpacity style={styles.sheetCtaWrap} onPress={() => setSelectedEvent(null)} activeOpacity={0.88}>
                            <LinearGradient colors={[C.accent, C.accentLight]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.sheetCta}>
                                <MaterialCommunityIcons name="check-circle-outline" size={18} color="#FFF" />
                                <Text style={styles.sheetCtaTxt}>Got it</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    )
}

// ─── SectionLabel ─────────────────────────────────────────────────────────────
function SectionLabel({
    icon, label, count, color, bg, style,
}: { icon: string; label: string; count: number; color: string; bg: string; style?: object }) {
    return (
        <View style={[styles.sectionRow, style]}>
            <View style={[styles.sectionPill, { backgroundColor: bg }]}>
                <MaterialCommunityIcons name={icon as any} size={12} color={color} />
                <Text style={[styles.sectionPillTxt, { color }]}>{label}</Text>
            </View>
            <Text style={styles.sectionCount}>{count} events</Text>
        </View>
    )
}

// ─── MetaChip ─────────────────────────────────────────────────────────────────
function MetaChip({
    icon, label, value, iconBg, iconColor,
}: { icon: string; label: string; value: string; iconBg: string; iconColor: string }) {
    return (
        <View style={styles.metaChip}>
            <View style={[styles.metaIconWrap, { backgroundColor: iconBg }]}>
                <MaterialCommunityIcons name={icon as any} size={16} color={iconColor} />
            </View>
            <View>
                <Text style={styles.metaLabel}>{label}</Text>
                <Text style={styles.metaValue}>{value}</Text>
            </View>
        </View>
    )
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({

    root: { flex: 1, backgroundColor: C.bg },

    // Header
    headerContent: {
        paddingHorizontal: 18,
        paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 6 : 8,
        paddingBottom: 18,
    },
    navRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    iconBtn: {
        width: 40, height: 40, borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
        justifyContent: 'center', alignItems: 'center',
    },
    navCenter: { flex: 1, alignItems: 'center' },
    navTitle: { fontSize: 18, fontWeight: '800', color: '#FFF', letterSpacing: -0.3 },
    navSub:   { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 },

    searchBar: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 13,
        paddingHorizontal: 14,
        paddingVertical: Platform.OS === 'ios' ? 13 : 9,
        gap: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1, shadowRadius: 8,
        elevation: 4,
    },
    searchInput: { flex: 1, fontSize: 15, color: C.text, padding: 0, margin: 0 },

    // Body — MUST be flex:1
    body: { flex: 1 },

    centred: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
    loadingTxt: { marginTop: 14, fontSize: 14, color: C.textMuted },
    emptyIconWrap: {
        width: 80, height: 80, borderRadius: 24,
        backgroundColor: C.accentPale,
        justifyContent: 'center', alignItems: 'center', marginBottom: 18,
    },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: C.textSub, marginBottom: 8 },
    emptySub:   { fontSize: 14, color: C.textMuted, textAlign: 'center', lineHeight: 21 },

    // List
    listContent: { padding: 18, paddingBottom: 100 },

    // Section
    sectionRow: {
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', marginBottom: 14,
    },
    sectionPill: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 10, paddingVertical: 5,
        borderRadius: 20, gap: 5,
    },
    sectionPillTxt: { fontSize: 12, fontWeight: '700' },
    sectionCount:   { fontSize: 12, color: C.textMuted, fontWeight: '600' },

    // Card
    card: {
        backgroundColor: C.surface,
        borderRadius: 20, overflow: 'hidden',
        marginBottom: 16,
        borderWidth: 1, borderColor: C.border,
        shadowColor: '#1A0A4B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.09, shadowRadius: 14,
        elevation: 4,
    },
    cardImgWrap: { height: 172, backgroundColor: C.accentPale, position: 'relative' },
    cardImg:     { width: '100%', height: '100%' },
    cardImgEmpty: {
        width: '100%', height: '100%',
        backgroundColor: C.accentPale,
        justifyContent: 'center', alignItems: 'center',
    },
    dateBadge: {
        position: 'absolute', top: 12, left: 12,
        backgroundColor: C.accent,
        borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8,
        alignItems: 'center', minWidth: 50,
        shadowColor: C.accent,
        shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.45, shadowRadius: 6,
        elevation: 6,
    },
    dateBadgeDay: { fontSize: 20, fontWeight: '900', color: '#FFF', lineHeight: 22 },
    dateBadgeMon: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.9)', textTransform: 'uppercase', letterSpacing: 0.6 },
    pastTag: {
        position: 'absolute', top: 12, right: 12,
        backgroundColor: 'rgba(0,0,0,0.52)',
        borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4,
    },
    pastTagTxt: { fontSize: 10, fontWeight: '800', color: '#FFF', letterSpacing: 1.2 },
    cardBody:  { padding: 16 },
    cardTitle: { fontSize: 16, fontWeight: '800', color: C.text, marginBottom: 6, lineHeight: 22 },
    cardDesc:  { fontSize: 13, color: C.textSub, lineHeight: 19, marginBottom: 14 },
    cardFooter: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingTop: 12, borderTopWidth: 1, borderTopColor: C.borderLight,
    },
    timeChip: {
        flexDirection: 'row', alignItems: 'center', gap: 5,
        backgroundColor: C.accentPale, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8,
    },
    timeChipTxt: { fontSize: 12, color: C.accent, fontWeight: '700' },
    detailRow:   { flexDirection: 'row', alignItems: 'center', gap: 2 },
    detailTxt:   { fontSize: 13, color: C.accent, fontWeight: '700' },

    // Modal
    backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(8,4,28,0.52)' },
    sheet: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: C.surface,
        borderTopLeftRadius: 28, borderTopRightRadius: 28,
        maxHeight: '90%', overflow: 'hidden',
        ...Platform.select({
            ios:     { shadowColor: '#000', shadowOffset: { width: 0, height: -6 }, shadowOpacity: 0.15, shadowRadius: 20 },
            android: { elevation: 24 },
        }),
    },
    sheetHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#DDD', alignSelf: 'center', marginTop: 14 },
    sheetHero:      { width: '100%', height: 200 },
    sheetHeroEmpty: { backgroundColor: C.accentPale, justifyContent: 'center', alignItems: 'center' },
    sheetScroll:    { maxHeight: 340 },
    sheetScrollContent: { padding: 20, paddingBottom: 8 },
    sheetTitleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 16 },
    sheetTitle:    { flex: 1, fontSize: 20, fontWeight: '800', color: C.text, lineHeight: 27 },
    sheetCloseBtn: {
        width: 34, height: 34, borderRadius: 10,
        backgroundColor: '#F4F3FB',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: C.border,
    },
    sheetMetaRow: { flexDirection: 'row', gap: 12, marginBottom: 18 },
    metaChip: {
        flex: 1, flexDirection: 'row', alignItems: 'center',
        gap: 10, backgroundColor: '#F8F7FE',
        padding: 12, borderRadius: 14,
        borderWidth: 1, borderColor: C.border,
    },
    metaIconWrap: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    metaLabel:    { fontSize: 10, color: C.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
    metaValue:    { fontSize: 13, color: C.text, fontWeight: '600', marginTop: 2 },
    sheetDivider: { height: 1, backgroundColor: C.borderLight, marginBottom: 14 },
    sheetDesc:    { fontSize: 14, color: C.textSub, lineHeight: 23 },
    sheetFooter:  { padding: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.borderLight },
    sheetCtaWrap: { borderRadius: 14, overflow: 'hidden' },
    sheetCta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 8 },
    sheetCtaTxt:  { fontSize: 16, fontWeight: '800', color: '#FFF' },
})
