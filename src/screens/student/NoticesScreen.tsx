import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, StatusBar, Modal } from 'react-native'
import { Text, ActivityIndicator, Searchbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { supabase } from '../../services/supabase'
import { colors, spacing, elevation } from '../../constants/theme'

interface Notice { id: string; title: string; content: string; priority: string; created_at: string }

const PRIORITY = {
    urgent: { color: colors.error,   bg: colors.errorLight,   textColor: colors.errorText,   icon: 'alert-circle',  label: 'URGENT' },
    high:   { color: colors.warning, bg: colors.warningLight, textColor: colors.warningText, icon: 'alert',         label: 'HIGH'   },
    normal: { color: colors.accent,  bg: colors.accentPale,   textColor: colors.accent,      icon: 'information',   label: 'INFO'   },
} as const

export default function NoticesScreen() {
    const navigation = useNavigation()
    const [notices, setNotices]           = useState<Notice[]>([])
    const [loading, setLoading]           = useState(true)
    const [refreshing, setRefreshing]     = useState(false)
    const [searchQuery, setSearchQuery]   = useState('')
    const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null)
    const [filterPriority, setFilterPriority] = useState<string | null>(null)

    const fetchNotices = async () => {
        try {
            const { data, error } = await supabase.from('notices').select('*').order('created_at', { ascending: false })
            if (!error) setNotices(data || [])
        } catch (e) { console.error(e) }
        setLoading(false)
    }

    const onRefresh = async () => { setRefreshing(true); await fetchNotices(); setRefreshing(false) }
    useEffect(() => { fetchNotices() }, [])

    const filtered = notices.filter(n => {
        const matchSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.content.toLowerCase().includes(searchQuery.toLowerCase())
        const matchPriority = !filterPriority || n.priority === filterPriority
        return matchSearch && matchPriority
    })

    const urgentCount = notices.filter(n => n.priority === 'urgent').length

    const getPriority = (p: string) => PRIORITY[p as keyof typeof PRIORITY] || PRIORITY.normal

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />

            <LinearGradient
                colors={[colors.primaryDark, colors.primary, colors.primaryLight]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={styles.headerRow}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <View style={styles.titleRow}>
                            <Text style={styles.headerTitle}>Notices</Text>
                            {urgentCount > 0 && (
                                <View style={styles.urgentBadge}>
                                    <Text style={styles.urgentBadgeText}>{urgentCount} urgent</Text>
                                </View>
                            )}
                        </View>
                        <Text style={styles.headerSub}>{notices.length} total notices</Text>
                    </View>
                    <View style={{ width: 40 }} />
                </View>

                <Searchbar
                    placeholder="Search notices..."
                    onChangeText={setSearchQuery}
                    value={searchQuery}
                    style={styles.searchBar}
                    inputStyle={styles.searchInput}
                    iconColor="rgba(255,255,255,0.6)"
                    placeholderTextColor="rgba(255,255,255,0.4)"
                />

                {/* Priority Filter */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
                    {([null, 'urgent', 'high', 'normal'] as const).map(p => {
                        const isActive = filterPriority === p
                        const cfg = p ? PRIORITY[p] : null
                        return (
                            <TouchableOpacity
                                key={p || 'all'}
                                onPress={() => setFilterPriority(p)}
                                activeOpacity={0.8}
                                style={[styles.filterChip, isActive && styles.filterChipActive]}
                            >
                                {cfg && <MaterialCommunityIcons name={cfg.icon as any} size={12} color={isActive ? (cfg?.color || '#fff') : 'rgba(255,255,255,0.6)'} />}
                                <Text style={[styles.filterChipText, isActive && styles.filterChipTextActive]}>
                                    {p ? PRIORITY[p].label : 'ALL'}
                                </Text>
                            </TouchableOpacity>
                        )
                    })}
                </ScrollView>
            </LinearGradient>

            <ScrollView
                style={styles.content} contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
            >
                {loading ? (
                    <ActivityIndicator color={colors.accent} style={{ marginTop: 60 }} />
                ) : filtered.length === 0 ? (
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIconBg}>
                            <MaterialCommunityIcons name="bell-off-outline" size={36} color={colors.textMuted} />
                        </View>
                        <Text style={styles.emptyTitle}>No notices found</Text>
                        <Text style={styles.emptySub}>Stay tuned for important updates</Text>
                    </View>
                ) : (
                    filtered.map((notice) => {
                        const cfg = getPriority(notice.priority)
                        return (
                            <TouchableOpacity key={notice.id} onPress={() => setSelectedNotice(notice)} activeOpacity={0.88} style={styles.noticeCard}>
                                <View style={[styles.cardAccentBar, { backgroundColor: cfg.color }]} />
                                <View style={styles.cardContent}>
                                    <View style={styles.cardTop}>
                                        <View style={[styles.priorityBadge, { backgroundColor: cfg.bg }]}>
                                            <MaterialCommunityIcons name={cfg.icon as any} size={11} color={cfg.color} />
                                            <Text style={[styles.priorityBadgeText, { color: cfg.color }]}>{cfg.label}</Text>
                                        </View>
                                        <Text style={styles.noticeDate}>
                                            {new Date(notice.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                        </Text>
                                    </View>
                                    <Text style={styles.noticeTitle} numberOfLines={2}>{notice.title}</Text>
                                    <Text style={styles.noticeBrief} numberOfLines={2}>{notice.content}</Text>
                                    <View style={styles.cardBottom}>
                                        <Text style={styles.tapHint}>Tap to read full notice</Text>
                                        <MaterialCommunityIcons name="chevron-right" size={16} color={colors.textMuted} />
                                    </View>
                                </View>
                            </TouchableOpacity>
                        )
                    })
                )}
            </ScrollView>

            {/* Detail Modal */}
            <Modal visible={!!selectedNotice} transparent animationType="slide" onRequestClose={() => setSelectedNotice(null)}>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalSheet}>
                        <View style={styles.modalHandle} />

                        {selectedNotice && (() => {
                            const cfg = getPriority(selectedNotice.priority)
                            return (
                                <>
                                    <View style={[styles.modalPriorityBand, { backgroundColor: cfg.bg }]}>
                                        <MaterialCommunityIcons name={cfg.icon as any} size={16} color={cfg.color} />
                                        <Text style={[styles.modalPriorityText, { color: cfg.color }]}>{cfg.label} PRIORITY</Text>
                                    </View>

                                    <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                                        <TouchableOpacity onPress={() => setSelectedNotice(null)} style={styles.modalCloseIcon}>
                                            <MaterialCommunityIcons name="close" size={20} color={colors.textMuted} />
                                        </TouchableOpacity>
                                        <Text style={styles.modalTitle}>{selectedNotice.title}</Text>
                                        <View style={styles.modalDateRow}>
                                            <MaterialCommunityIcons name="calendar-outline" size={14} color={colors.textMuted} />
                                            <Text style={styles.modalDateText}>
                                                Posted on {new Date(selectedNotice.created_at).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                            </Text>
                                        </View>
                                        <View style={styles.modalDivider} />
                                        <Text style={styles.modalContent}>{selectedNotice.content}</Text>
                                    </ScrollView>

                                    <TouchableOpacity onPress={() => setSelectedNotice(null)} activeOpacity={0.88} style={styles.modalOkWrap}>
                                        <LinearGradient
                                            colors={[colors.accent, colors.accentLight]}
                                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                                            style={styles.modalOkBtn}
                                        >
                                            <Text style={styles.modalOkText}>Got it</Text>
                                        </LinearGradient>
                                    </TouchableOpacity>
                                </>
                            )
                        })()}
                    </View>
                </View>
            </Modal>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    header: {
        paddingTop: 54, paddingHorizontal: spacing.lg, paddingBottom: 16,
        borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    },
    headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
    headerCenter: { alignItems: 'center' },
    titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
    urgentBadge: { backgroundColor: colors.errorLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
    urgentBadgeText: { fontSize: 11, color: colors.error, fontWeight: '800' },
    headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 3 },
    searchBar: { backgroundColor: 'rgba(255,255,255,0.13)', elevation: 0, borderRadius: 14, height: 48, marginBottom: 14 },
    searchInput: { color: '#fff', fontSize: 14 },

    filterRow: { flexDirection: 'row', gap: 8, paddingBottom: 4 },
    filterChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.12)' },
    filterChipActive: { backgroundColor: '#fff' },
    filterChipText: { fontSize: 12, color: 'rgba(255,255,255,0.65)', fontWeight: '700' },
    filterChipTextActive: { color: colors.primary },

    content: { flex: 1 },
    scrollContent: { padding: spacing.lg, paddingBottom: 60 },

    noticeCard: {
        backgroundColor: colors.surface, borderRadius: 16, marginBottom: 12,
        flexDirection: 'row', overflow: 'hidden',
        borderWidth: 1, borderColor: colors.border, ...elevation.sm,
    },
    cardAccentBar: { width: 5 },
    cardContent: { flex: 1, padding: 14 },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    priorityBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7 },
    priorityBadgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
    noticeDate: { fontSize: 11, color: colors.textMuted },
    noticeTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, lineHeight: 21, marginBottom: 5 },
    noticeBrief: { fontSize: 13, color: colors.textMuted, lineHeight: 19, marginBottom: 10 },
    cardBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    tapHint: { fontSize: 12, color: colors.textMuted, fontStyle: 'italic' },

    emptyState: { alignItems: 'center', paddingVertical: 80 },
    emptyIconBg: { width: 80, height: 80, borderRadius: 22, backgroundColor: colors.surfaceLight, justifyContent: 'center', alignItems: 'center', marginBottom: 18 },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.textSecondary, marginBottom: 8 },
    emptySub: { fontSize: 13, color: colors.textMuted, textAlign: 'center' },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(27,42,107,0.35)', justifyContent: 'flex-end' },
    modalSheet: { backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '88%', overflow: 'hidden' },
    modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginTop: 12, marginBottom: 0 },
    modalPriorityBand: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 12 },
    modalPriorityText: { fontSize: 13, fontWeight: '800', letterSpacing: 1 },
    modalScroll: { padding: 20 },
    modalCloseIcon: { position: 'absolute', top: 0, right: 0, padding: 4 },
    modalTitle: { fontSize: 20, fontWeight: '800', color: colors.textPrimary, lineHeight: 26, marginRight: 36, marginBottom: 10 },
    modalDateRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 },
    modalDateText: { fontSize: 13, color: colors.textMuted },
    modalDivider: { height: 1, backgroundColor: colors.borderLight, marginBottom: 14 },
    modalContent: { fontSize: 15, color: colors.textSecondary, lineHeight: 24, paddingBottom: 24 },
    modalOkWrap: { margin: 20, borderRadius: 16, overflow: 'hidden' },
    modalOkBtn: { paddingVertical: 18, alignItems: 'center' },
    modalOkText: { fontSize: 16, fontWeight: '800', color: '#fff' },
})