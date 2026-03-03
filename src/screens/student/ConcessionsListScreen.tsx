import React, { useEffect, useState, useCallback } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, StatusBar } from 'react-native'
import { Text, ActivityIndicator } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase } from '../../services/supabase'
import { colors, spacing, elevation, statusConfig } from '../../constants/theme'
import { Concession } from '../../types'

function FilterTab({ label, active, count, onPress }: {
    label: string; active: boolean; count: number; onPress: () => void
}) {
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.8}
            style={[styles.filterTab, active && styles.filterTabActive]}>
            <Text style={[styles.filterTabText, active && styles.filterTabTextActive]}>{label}</Text>
            <View style={[styles.filterBadge, active && styles.filterBadgeActive]}>
                <Text style={[styles.filterBadgeText, active && styles.filterBadgeTextActive]}>{count}</Text>
            </View>
        </TouchableOpacity>
    )
}

export default function ConcessionsListScreen() {
    const navigation = useNavigation()
    const { user } = useAuthStore()
    const [concessions, setConcessions] = useState<Concession[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all')

    const fetchConcessions = useCallback(async () => {
        if (!user?.id) return
        try {
            const { data, error } = await supabase
                .from('concessions').select('*')
                .eq('student_id', user.id).order('created_at', { ascending: false })
            if (!error) setConcessions(data || [])
        } catch (e) { console.error(e) }
        setLoading(false)
    }, [user?.id])

    const onRefresh = async () => { setRefreshing(true); await fetchConcessions(); setRefreshing(false) }
    useEffect(() => { fetchConcessions() }, [fetchConcessions])

    const filtered = filter === 'all' ? concessions : concessions.filter(c => c.status === filter)
    const counts = {
        all:      concessions.length,
        pending:  concessions.filter(c => c.status === 'pending').length,
        approved: concessions.filter(c => c.status === 'approved').length,
        rejected: concessions.filter(c => c.status === 'rejected').length,
    }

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
                        <Text style={styles.headerTitle}>My Applications</Text>
                        <Text style={styles.headerSub}>{concessions.length} total</Text>
                    </View>
                    <View style={{ width: 40 }} />
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
                    {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
                        <FilterTab
                            key={f}
                            label={f.charAt(0).toUpperCase() + f.slice(1)}
                            active={filter === f}
                            count={counts[f]}
                            onPress={() => setFilter(f)}
                        />
                    ))}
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
                            <MaterialCommunityIcons name="ticket-outline" size={36} color={colors.textMuted} />
                        </View>
                        <Text style={styles.emptyTitle}>No {filter === 'all' ? '' : filter} applications</Text>
                        <Text style={styles.emptySub}>
                            {filter === 'all' ? 'Submit your first concession application.' : `No ${filter} applications found.`}
                        </Text>
                    </View>
                ) : (
                    filtered.map((app) => {
                        const cfg = statusConfig[app.status as keyof typeof statusConfig] || statusConfig.pending
                        return (
                            <View key={app.id} style={styles.card}>
                                <View style={[styles.cardTopBar, { backgroundColor: cfg.color }]} />
                                <View style={styles.cardBody}>
                                    {/* Route */}
                                    <View style={styles.routeSection}>
                                        <View style={styles.routeCol}>
                                            <View style={styles.routeIconRow}>
                                                <View style={[styles.routeDot, { backgroundColor: colors.accent }]} />
                                                <Text style={styles.routeCity}>{app.from_station}</Text>
                                            </View>
                                            <View style={styles.routeLineWrap}>
                                                <View style={styles.routeVertLine} />
                                            </View>
                                            <View style={styles.routeIconRow}>
                                                <View style={[styles.routeDot, { backgroundColor: colors.success }]} />
                                                <Text style={styles.routeCity}>{app.to_station}</Text>
                                            </View>
                                        </View>
                                        <View style={styles.statusSection}>
                                            <View style={[styles.statusChip, { backgroundColor: cfg.background }]}>
                                                <MaterialCommunityIcons name={cfg.icon as any} size={13} color={cfg.color} />
                                                <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
                                            </View>
                                            <Text style={styles.dateText}>
                                                {new Date(app.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </Text>
                                        </View>
                                    </View>

                                    {/* Tags */}
                                    <View style={styles.tagsRow}>
                                        <View style={styles.tag}>
                                            <MaterialCommunityIcons name="train-variant" size={12} color={colors.textMuted} />
                                            <Text style={styles.tagText}>{app.railway_line || 'Railway'}</Text>
                                        </View>
                                        <View style={styles.tag}>
                                            <MaterialCommunityIcons name="seat-passenger" size={12} color={colors.textMuted} />
                                            <Text style={styles.tagText}>{app.class_type} class</Text>
                                        </View>
                                        <View style={styles.tag}>
                                            <MaterialCommunityIcons name="calendar-range" size={12} color={colors.textMuted} />
                                            <Text style={styles.tagText}>{app.duration}</Text>
                                        </View>
                                    </View>

                                    {/* Remarks */}
                                    {(app.collection_room || app.remarks) && (
                                        <View style={styles.remarksBox}>
                                            {app.collection_room && (
                                                <View style={styles.remarkRow}>
                                                    <View style={[styles.remarkIcon, { backgroundColor: colors.successLight }]}>
                                                        <MaterialCommunityIcons name="office-building-marker" size={13} color={colors.success} />
                                                    </View>
                                                    <Text style={styles.remarkLabel}>Collect from</Text>
                                                    <Text style={styles.remarkValue}>{app.collection_room}</Text>
                                                </View>
                                            )}
                                            {app.remarks && (
                                                <View style={styles.remarkRow}>
                                                    <View style={[styles.remarkIcon, { backgroundColor: cfg.background }]}>
                                                        <MaterialCommunityIcons
                                                            name={app.status === 'rejected' ? 'alert-circle-outline' : 'information-outline'}
                                                            size={13} color={cfg.color}
                                                        />
                                                    </View>
                                                    <Text style={styles.remarkLabel}>Note</Text>
                                                    <Text style={styles.remarkValue}>{app.remarks}</Text>
                                                </View>
                                            )}
                                        </View>
                                    )}
                                </View>
                            </View>
                        )
                    })
                )}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    header: {
        paddingTop: 54, paddingHorizontal: spacing.lg, paddingBottom: 16,
        borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    },
    headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
    headerCenter: { flex: 1, alignItems: 'center' },
    headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
    headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 2 },

    filterRow: { flexDirection: 'row', gap: 8, paddingBottom: 4 },
    filterTab: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    filterTabActive: { backgroundColor: '#fff' },
    filterTabText: { fontSize: 13, color: 'rgba(255,255,255,0.75)', fontWeight: '600' },
    filterTabTextActive: { color: colors.primary },
    filterBadge: { marginLeft: 6, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.2)' },
    filterBadgeActive: { backgroundColor: colors.accentPale },
    filterBadgeText: { fontSize: 11, color: 'rgba(255,255,255,0.75)', fontWeight: '700' },
    filterBadgeTextActive: { color: colors.accent },

    content: { flex: 1 },
    scrollContent: { padding: spacing.lg, paddingBottom: 60 },

    card: {
        backgroundColor: colors.surface, borderRadius: 16, marginBottom: 14,
        borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
        ...elevation.sm,
    },
    cardTopBar: { height: 4 },
    cardBody: { padding: 16 },

    routeSection: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
    routeCol: { flex: 1, marginRight: 12 },
    routeIconRow: { flexDirection: 'row', alignItems: 'center' },
    routeDot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
    routeCity: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
    routeLineWrap: { paddingLeft: 4, paddingVertical: 4 },
    routeVertLine: { width: 2, height: 16, backgroundColor: colors.border, marginLeft: 3 },

    statusSection: { alignItems: 'flex-end' },
    statusChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, marginBottom: 6, gap: 4 },
    statusText: { fontSize: 12, fontWeight: '800' },
    dateText: { fontSize: 11, color: colors.textMuted },

    tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    tag: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceLight, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, gap: 4 },
    tagText: { fontSize: 11, color: colors.textSecondary, fontWeight: '600' },

    remarksBox: { marginTop: 14, backgroundColor: colors.surfaceLight, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.borderLight, gap: 8 },
    remarkRow: { flexDirection: 'row', alignItems: 'center' },
    remarkIcon: { width: 26, height: 26, borderRadius: 8, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
    remarkLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '600', marginRight: 6, width: 72 },
    remarkValue: { fontSize: 12, color: colors.textPrimary, flex: 1 },

    emptyState: { alignItems: 'center', paddingVertical: 80 },
    emptyIconBg: { width: 80, height: 80, borderRadius: 22, backgroundColor: colors.surfaceLight, justifyContent: 'center', alignItems: 'center', marginBottom: 18 },
    emptyTitle: { fontSize: 18, fontWeight: '700', color: colors.textSecondary, marginBottom: 8 },
    emptySub: { fontSize: 13, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
})