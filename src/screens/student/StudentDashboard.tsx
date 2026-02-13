import React, { useEffect, useState, useCallback } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Dimensions, StatusBar, Animated, Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Text, Card, Title, Paragraph, Badge, ActivityIndicator, Avatar, Snackbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius } from '../../constants/theme'
import { Concession } from '../../types'

const { width } = Dimensions.get('window')

function StatCard({ icon, count, label, color }: { icon: string, count: number, label: string, color: string }) {
    return (
        <Card style={styles.statCard}>
            <LinearGradient
                colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.01)']}
                style={styles.statGradient}
            >
                <View style={[styles.statIconContainer, { backgroundColor: color + '20' }]}>
                    <MaterialCommunityIcons name={icon as any} size={20} color={color} />
                </View>
                <Text style={styles.statNumber}>{count}</Text>
                <Text style={styles.statLabel}>{label}</Text>
            </LinearGradient>
        </Card>
    )
}

function QuickActionCard({ icon, title, subtitle, color, onPress }: any) {
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.actionCardWrapper}>
            <LinearGradient
                colors={[colors.surfaceLight, colors.surface]}
                style={styles.actionCard}
            >
                <View style={[styles.actionIconCircle, { backgroundColor: color + '15' }]}>
                    <MaterialCommunityIcons name={icon} size={28} color={color} />
                </View>
                <Text style={styles.actionTitle}>{title}</Text>
                <Text style={styles.actionSubtitle}>{subtitle}</Text>
            </LinearGradient>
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
    const scrollY = new Animated.Value(0)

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

    useFocusEffect(
        useCallback(() => {
            fetchConcessions()
        }, [fetchConcessions])
    )

    useEffect(() => {
        if ((route.params as any)?.submitted) {
            setShowSuccessToast(true)
            // Clear the param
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

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header with Gradient Background */}
            <Animated.View style={styles.header}>
                <LinearGradient
                    colors={[colors.primaryDark, colors.primary]}
                    style={StyleSheet.absoluteFill}
                />
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.greeting}>Welcome Back,</Text>
                        <Text style={styles.userName}>{profile?.full_name?.split(' ')[0] || 'Student'}</Text>
                    </View>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('Profile' as never)}
                        activeOpacity={0.7}
                    >
                        <Avatar.Text
                            size={48}
                            label={(profile?.full_name || 'S').charAt(0).toUpperCase()}
                            style={styles.avatar}
                            labelStyle={styles.avatarLabel}
                        />
                    </TouchableOpacity>
                </View>

                {/* Floating Stats */}
                <View style={styles.statsContainer}>
                    <StatCard icon="clock-outline" count={pendingCount} label="Pending" color={colors.warning} />
                    <StatCard icon="check-decagram-outline" count={approvedCount} label="Approved" color={colors.success} />
                    <StatCard icon="layers-outline" count={concessions.length} label="Total" color={colors.accent} />
                </View>
            </Animated.View>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.accent}
                        colors={[colors.accent]}
                        progressBackgroundColor={colors.surfaceLight}
                    />
                }
            >
                {/* Feature Grid */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Services</Text>
                </View>

                <View style={styles.grid}>
                    <QuickActionCard
                        icon="ticket-percent-outline"
                        title="New Request"
                        subtitle="Apply Concession"
                        color={colors.accent}
                        onPress={() => navigation.navigate('ConcessionForm' as never)}
                    />
                    <QuickActionCard
                        icon="calendar-month-outline"
                        title="Events"
                        subtitle="Campus Vibes"
                        color={colors.success}
                        onPress={() => navigation.navigate('Events' as never)}
                    />
                    <QuickActionCard
                        icon="bell-outline"
                        title="Notices"
                        subtitle="College Updates"
                        color={colors.warning}
                        onPress={() => navigation.navigate('Notices' as never)}
                    />
                    <QuickActionCard
                        icon="card-account-details-outline"
                        title="Digital ID"
                        subtitle="Your Identity"
                        color={colors.primaryLight}
                        onPress={() => navigation.navigate('DigitalIDCard' as never)}
                    />
                </View>

                {/* Activity List */}
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Recent Activity</Text>
                    <TouchableOpacity onPress={() => navigation.navigate('ConcessionsList' as never)}>
                        <Text style={styles.seeAll}>View All</Text>
                    </TouchableOpacity>
                </View>

                {loading ? (
                    <ActivityIndicator color={colors.accent} style={styles.loader} />
                ) : concessions.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <MaterialCommunityIcons name="text-box-remove-outline" size={64} color={colors.textMuted} />
                        <Text style={styles.emptyText}>No applications found</Text>
                        <TouchableOpacity
                            style={styles.emptyButton}
                            onPress={() => navigation.navigate('ConcessionForm' as never)}
                        >
                            <Text style={styles.emptyButtonText}>Start Application</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    concessions.slice(0, 3).map((app, index) => (
                        <TouchableOpacity
                            key={app.id}
                            activeOpacity={0.8}
                            onPress={() => navigation.navigate('ConcessionsList' as never)}
                        >
                            <Card style={styles.itemCard}>
                                <Card.Content style={styles.itemContent}>
                                    <View style={[styles.statusIndicator, {
                                        backgroundColor:
                                            app.status === 'approved' ? colors.success :
                                                app.status === 'rejected' ? colors.error : colors.warning
                                    }]} />
                                    <View style={styles.itemInfo}>
                                        <Text style={styles.itemRoute}>{app.from_station} ➔ {app.to_station}</Text>
                                        <Text style={styles.itemMeta}>{app.class_type} • {app.duration}</Text>
                                    </View>
                                    <View style={styles.itemRight}>
                                        <Text style={styles.itemDate}>
                                            {new Date(app.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </Text>
                                        <MaterialCommunityIcons name="chevron-right" size={20} color={colors.textMuted} />
                                    </View>
                                </Card.Content>
                            </Card>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>

            <Snackbar
                visible={showSuccessToast}
                onDismiss={() => setShowSuccessToast(false)}
                duration={3000}
                style={styles.snackbar}
                action={{
                    label: 'OK',
                    onPress: () => setShowSuccessToast(false),
                }}
            >
                Application submitted successfully
            </Snackbar>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        paddingTop: 64,
        paddingHorizontal: spacing.lg,
        paddingBottom: 40,
        borderBottomLeftRadius: borderRadius.xl,
        borderBottomRightRadius: borderRadius.xl,
        overflow: 'hidden',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    greeting: {
        fontSize: 16,
        color: colors.textSecondary,
        opacity: 0.8,
    },
    userName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.textPrimary,
        letterSpacing: -0.5,
    },
    avatar: {
        backgroundColor: colors.accent,
        ...Platform.select({
            web: {
                boxShadow: `0 4px 8px ${colors.accent}`,
            },
            default: {
                elevation: 8,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
            }
        })
    },
    avatarLabel: {
        fontWeight: 'bold',
        color: '#fff',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    statCard: {
        width: (width - spacing.lg * 2 - spacing.md * 2) / 3,
        backgroundColor: colors.surfaceLight,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
        elevation: 0,
        overflow: 'hidden',
    },
    statGradient: {
        padding: spacing.md,
        alignItems: 'center',
    },
    statIconContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.xs,
    },
    statNumber: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    statLabel: {
        fontSize: 11,
        color: colors.textSecondary,
        marginTop: 2,
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        paddingTop: spacing.xl,
        paddingHorizontal: spacing.lg,
        paddingBottom: 40,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.textPrimary,
        letterSpacing: -0.5,
    },
    seeAll: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.accent,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -spacing.sm,
        marginBottom: spacing.xl,
    },
    actionCardWrapper: {
        width: '50%',
        padding: spacing.sm,
    },
    actionCard: {
        padding: spacing.lg,
        borderRadius: borderRadius.xl,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
        minHeight: 140,
    },
    actionIconCircle: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    actionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: 2,
    },
    actionSubtitle: {
        fontSize: 12,
        color: colors.textSecondary,
        lineHeight: 16,
    },
    loader: {
        marginTop: 40,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        color: colors.textMuted,
        marginTop: spacing.md,
        marginBottom: spacing.lg,
    },
    emptyButton: {
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
        backgroundColor: colors.surfaceLight,
        borderRadius: borderRadius.full,
    },
    emptyButtonText: {
        color: colors.accent,
        fontWeight: 'bold',
    },
    itemCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.sm,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.03)',
        elevation: 2,
    },
    itemContent: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: spacing.sm,
    },
    statusIndicator: {
        width: 4,
        height: 32,
        borderRadius: 2,
        marginRight: spacing.md,
    },
    itemInfo: {
        flex: 1,
    },
    itemRoute: {
        fontSize: 15,
        fontWeight: '600',
        color: colors.textPrimary,
        marginBottom: 2,
    },
    itemMeta: {
        fontSize: 12,
        color: colors.textMuted,
    },
    itemRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    itemDate: {
        fontSize: 12,
        color: colors.textMuted,
        marginRight: spacing.xs,
    },
    snackbar: {
        backgroundColor: colors.success,
        marginBottom: 80, // Above tabs
    },
})
