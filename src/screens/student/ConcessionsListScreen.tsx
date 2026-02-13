import React, { useEffect, useState, useCallback } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, StatusBar } from 'react-native'
import { Text, Card, Title, ActivityIndicator } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius } from '../../constants/theme'
import { Concession } from '../../types'

function StatusBadge({ status }: { status: string }) {
    const getStatusStyle = () => {
        switch (status) {
            case 'approved': return { bg: colors.success, text: 'Approved' }
            case 'rejected': return { bg: colors.error, text: 'Rejected' }
            default: return { bg: colors.warning, text: 'Pending' }
        }
    }
    const style = getStatusStyle()
    return (
        <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
            <Text style={styles.statusText}>{style.text}</Text>
        </View>
    )
}

export default function ConcessionsListScreen() {
    const navigation = useNavigation()
    const { user } = useAuthStore()
    const [concessions, setConcessions] = useState<Concession[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)

    const fetchConcessions = useCallback(async () => {
        if (!user?.id) return

        try {
            const { data, error } = await supabase
                .from('concessions')
                .select('*')
                .eq('student_id', user.id)
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Fetch error:', error)
            } else {
                setConcessions(data || [])
            }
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

    useEffect(() => {
        fetchConcessions()
    }, [fetchConcessions])

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Title style={styles.headerTitle}>My Applications</Title>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
            >
                {loading ? (
                    <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
                ) : concessions.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons name="ticket-outline" size={64} color={colors.textMuted} />
                        <Text style={styles.emptyTitle}>No Applications Yet</Text>
                        <Text style={styles.emptySubtitle}>Your submitted concession applications will appear here.</Text>
                    </View>
                ) : (
                    concessions.map((app) => (
                        <Card key={app.id} style={styles.applicationCard}>
                            <Card.Content style={styles.appCardContent}>
                                <View style={styles.appCardLeft}>
                                    <View style={styles.routeContainer}>
                                        <MaterialCommunityIcons name="map-marker" size={16} color={colors.accent} />
                                        <Text style={styles.routeText}>{app.from_station}</Text>
                                    </View>
                                    <View style={styles.routeLine}>
                                        <View style={styles.routeDot} />
                                        <View style={styles.routeDash} />
                                        <View style={styles.routeDot} />
                                    </View>
                                    <View style={styles.routeContainer}>
                                        <MaterialCommunityIcons name="map-marker-check" size={16} color={colors.success} />
                                        <Text style={styles.routeText}>{app.to_station}</Text>
                                    </View>
                                </View>
                                <View style={styles.appCardRight}>
                                    <StatusBadge status={app.status} />
                                    <Text style={styles.appDate}>
                                        {new Date(app.created_at).toLocaleDateString()}
                                    </Text>
                                </View>
                            </Card.Content>
                            <View style={styles.cardFooter}>
                                <View style={styles.detailItem}>
                                    <MaterialCommunityIcons name="train" size={14} color={colors.textMuted} />
                                    <Text style={styles.detailText}>{app.class_type}</Text>
                                </View>
                                <View style={styles.detailItem}>
                                    <MaterialCommunityIcons name="calendar-range" size={14} color={colors.textMuted} />
                                    <Text style={styles.detailText}>{app.duration}</Text>
                                </View>
                            </View>

                            {(app.collection_room || app.remarks) && (
                                <View style={styles.remarksSection}>
                                    {app.collection_room && (
                                        <View style={styles.remarkRow}>
                                            <MaterialCommunityIcons name="office-building" size={16} color={colors.success} />
                                            <Text style={styles.remarkLabel}>Collect from:</Text>
                                            <Text style={styles.remarkValue}>{app.collection_room}</Text>
                                        </View>
                                    )}
                                    {app.remarks && (
                                        <View style={styles.remarkRow}>
                                            <MaterialCommunityIcons
                                                name={app.status === 'rejected' ? 'alert-circle' : 'information'}
                                                size={16}
                                                color={app.status === 'rejected' ? colors.error : colors.textMuted}
                                            />
                                            <Text style={styles.remarkLabel}>Note:</Text>
                                            <Text style={styles.remarkValue}>{app.remarks}</Text>
                                        </View>
                                    )}
                                </View>
                            )}
                        </Card>
                    ))
                )}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.md,
        backgroundColor: colors.primaryDark,
    },
    backButton: {
        padding: spacing.xs,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: 40,
    },
    applicationCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.md,
        elevation: 2,
    },
    appCardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    appCardLeft: {
        flex: 1,
    },
    appCardRight: {
        alignItems: 'flex-end',
    },
    routeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    routeText: {
        fontSize: 14,
        color: colors.textPrimary,
        marginLeft: spacing.xs,
        fontWeight: '500',
    },
    routeLine: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 7,
        marginVertical: 4,
    },
    routeDot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: colors.textMuted,
    },
    routeDash: {
        flex: 1,
        height: 1,
        backgroundColor: colors.textMuted,
        marginHorizontal: 2,
        maxWidth: 20,
    },
    statusBadge: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#fff',
    },
    appDate: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: spacing.xs,
    },
    cardFooter: {
        flexDirection: 'row',
        padding: spacing.sm,
        paddingHorizontal: spacing.md,
        backgroundColor: 'rgba(255,255,255,0.03)',
        borderBottomLeftRadius: borderRadius.lg,
        borderBottomRightRadius: borderRadius.lg,
        borderTopWidth: 1,
        borderTopColor: colors.surfaceLight,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: spacing.lg,
    },
    detailText: {
        fontSize: 12,
        color: colors.textSecondary,
        marginLeft: 4,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 100,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginTop: spacing.md,
    },
    emptySubtitle: {
        fontSize: 14,
        color: colors.textMuted,
        marginTop: spacing.xs,
        textAlign: 'center',
    },
    remarksSection: {
        padding: spacing.md,
        backgroundColor: 'rgba(255,255,255,0.02)',
        borderBottomLeftRadius: borderRadius.lg,
        borderBottomRightRadius: borderRadius.lg,
    },
    remarkRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    remarkLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        color: colors.textSecondary,
        marginHorizontal: 8,
    },
    remarkValue: {
        fontSize: 12,
        color: colors.textPrimary,
        flex: 1,
    },
})
