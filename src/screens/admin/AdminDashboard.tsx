import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, StatusBar, Dimensions, Modal, Alert } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { Text, Card, Title, Paragraph, ActivityIndicator, TextInput, Button } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius } from '../../constants/theme'
import { Concession } from '../../types'

const { width } = Dimensions.get('window')

interface StatCardProps {
    icon: string
    count: number
    label: string
    color: string
}

function StatCard({ icon, count, label, color }: StatCardProps) {
    return (
        <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
                <MaterialCommunityIcons name={icon as any} size={24} color={color} />
            </View>
            <Text style={styles.statCount}>{count}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </View>
    )
}

function StatusBadge({ status }: { status: string }) {
    const getStatusStyle = () => {
        switch (status) {
            case 'approved': return { bg: colors.success, icon: 'check-circle' }
            case 'rejected': return { bg: colors.error, icon: 'close-circle' }
            default: return { bg: colors.warning, icon: 'clock-outline' }
        }
    }
    const style = getStatusStyle()
    return (
        <View style={[styles.statusBadge, { backgroundColor: style.bg }]}>
            <MaterialCommunityIcons name={style.icon as any} size={12} color="#fff" />
            <Text style={styles.statusText}>{status.charAt(0).toUpperCase() + status.slice(1)}</Text>
        </View>
    )
}

export default function AdminDashboard() {
    const navigation = useNavigation()
    const { signOut, profile } = useAuthStore()
    const [concessions, setConcessions] = useState<Concession[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)

    // Modal state for Approval/Rejection
    const [selectedApp, setSelectedApp] = useState<Concession | null>(null)
    const [actionType, setActionType] = useState<'approved' | 'rejected' | null>(null)
    const [roomNo, setRoomNo] = useState('')
    const [rejectReason, setRejectReason] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    async function fetchConcessions() {
        setLoading(true)
        console.log('Fetching concessions for admin profile:', profile?.id, 'Role:', profile?.role)
        try {
            const { data, error, status, statusText } = await supabase
                .from('concessions')
                .select('*, profiles:student_id(*)')
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Supabase Error:', error)
                Alert.alert('Database Error', error.message)
            } else {
                console.log('Query result:', {
                    count: data?.length,
                    status,
                    statusText,
                    firstItem: data && data.length > 0 ? {
                        id: data[0].id,
                        student: data[0].profiles ? 'Found' : 'Missing profile join'
                    } : 'No data'
                })
                setConcessions(data as Concession[] || [])
            }
        } catch (e) {
            console.error('Unexpected error in fetchConcessions:', e)
        }
        setLoading(false)
    }

    const onRefresh = async () => {
        setRefreshing(true)
        await fetchConcessions()
        setRefreshing(false)
    }

    useEffect(() => {
        fetchConcessions()
    }, [])

    async function handleProcessApplication() {
        if (!selectedApp || !actionType) return

        if (actionType === 'approved' && !roomNo) {
            Alert.alert('Error', 'Please enter a Room Number for collection')
            return
        }
        if (actionType === 'rejected' && !rejectReason) {
            Alert.alert('Error', 'Please enter a reason for rejection')
            return
        }

        setIsSubmitting(true)
        try {
            const updatePayload: any = { status: actionType }
            if (actionType === 'approved') {
                updatePayload.collection_room = roomNo
                updatePayload.remarks = 'Completed. Please collect from designated room.'
            } else {
                updatePayload.remarks = rejectReason
            }

            const { error } = await supabase
                .from('concessions')
                .update(updatePayload)
                .eq('id', selectedApp.id)

            if (error) throw error

            Alert.alert('Success', `Application ${actionType} successfully!`)
            setSelectedApp(null)
            setRoomNo('')
            setRejectReason('')
            fetchConcessions()
        } catch (e: any) {
            Alert.alert('Error', e.message)
        } finally {
            setIsSubmitting(false)
        }
    }

    const pendingCount = concessions.filter(a => a.status === 'pending').length
    const approvedCount = concessions.filter(a => a.status === 'approved').length
    const rejectedCount = concessions.filter(a => a.status === 'rejected').length

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerTop}>
                        <View>
                            <Text style={styles.greeting}>Admin Panel</Text>
                            <Text style={styles.userName}>{profile?.full_name || 'Administrator'}</Text>
                        </View>
                        <View style={{ flexDirection: 'row' }}>
                            <TouchableOpacity onPress={() => {
                                console.log('--- ADMIN DIAGNOSTICS ---');
                                console.log('Current User ID:', profile?.id);
                                console.log('Current User Role:', profile?.role);
                                console.log('Supabase session:', !!supabase.auth.getSession());
                                fetchConcessions();
                            }} style={[styles.logoutBtn, { marginRight: spacing.sm }]}>
                                <MaterialCommunityIcons name="database-search" size={24} color={colors.accent} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('EventManagement' as never)}
                                style={[styles.logoutBtn, { marginRight: spacing.sm }]}
                            >
                                <MaterialCommunityIcons name="calendar-edit" size={24} color={colors.textPrimary} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => signOut()} style={styles.logoutBtn}>
                                <MaterialCommunityIcons name="logout" size={24} color={colors.textPrimary} />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Quick Actions */}
                    <View style={styles.quickActions}>
                        <TouchableOpacity
                            style={styles.actionCard}
                            onPress={() => navigation.navigate('EventManagement' as never)}
                        >
                            <View style={[styles.actionIcon, { backgroundColor: colors.primaryLight + '20' }]}>
                                <MaterialCommunityIcons name="calendar-plus" size={24} color={colors.primaryLight} />
                            </View>
                            <Text style={styles.actionTitle}>Manage Events</Text>
                            <Text style={styles.actionSubtitle}>Add or remove campus events</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionCard, { marginTop: spacing.sm }]}
                            onPress={() => navigation.navigate('NoticeManagement' as never)}
                        >
                            <View style={[styles.actionIcon, { backgroundColor: colors.warning + '20' }]}>
                                <MaterialCommunityIcons name="bell-ring" size={24} color={colors.warning} />
                            </View>
                            <Text style={styles.actionTitle}>Post Notices</Text>
                            <Text style={styles.actionSubtitle}>Send important updates to students</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Stats Row */}
                    <View style={styles.statsRow}>
                        <StatCard icon="clock-outline" count={pendingCount} label="Pending" color={colors.warning} />
                        <StatCard icon="check-circle" count={approvedCount} label="Approved" color={colors.success} />
                        <StatCard icon="close-circle" count={rejectedCount} label="Rejected" color={colors.error} />
                    </View>
                </View>

                <View style={styles.innerContent}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>All Applications</Text>
                        <Text style={styles.sectionCount}>{concessions.length} total</Text>
                    </View>

                    {loading ? (
                        <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 40 }} />
                    ) : concessions.length === 0 ? (
                        <View style={styles.emptyState}>
                            <MaterialCommunityIcons name="inbox-outline" size={64} color={colors.textMuted} />
                            <Text style={styles.emptyTitle}>No Applications</Text>
                            <Text style={styles.emptySubtitle}>Applications will appear here</Text>
                        </View>
                    ) : (
                        concessions.map((app) => (
                            <Card key={app.id} style={styles.applicationCard}>
                                <Card.Content>
                                    <View style={styles.cardHeader}>
                                        <View style={styles.appIdContainer}>
                                            <Text style={styles.appId}>#{app.id.substring(0, 8)}</Text>
                                            <Text style={styles.studentNameHeader}>{app.profiles?.full_name || 'Loading...'}</Text>
                                            <Text style={styles.appDate}>
                                                {new Date(app.created_at).toLocaleDateString()}
                                            </Text>
                                        </View>
                                        <StatusBadge status={app.status} />
                                    </View>

                                    <View style={styles.routeSection}>
                                        <View style={styles.routePoint}>
                                            <View style={[styles.routeDot, { backgroundColor: colors.accent }]} />
                                            <Text style={styles.routeStation}>{app.from_station}</Text>
                                        </View>
                                        <View style={styles.routeLineHorizontal} />
                                        <View style={styles.routePoint}>
                                            <View style={[styles.routeDot, { backgroundColor: colors.success }]} />
                                            <Text style={styles.routeStation}>{app.to_station}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.detailsRow}>
                                        <View style={styles.detailItem}>
                                            <MaterialCommunityIcons name="map-search" size={16} color={colors.textMuted} />
                                            <Text style={styles.detailText}>{app.railway_line || 'Western'} Line</Text>
                                        </View>
                                        <View style={styles.detailItem}>
                                            <MaterialCommunityIcons name="train-car" size={16} color={colors.textMuted} />
                                            <Text style={styles.detailText}>{app.class_type} Class</Text>
                                        </View>
                                        <View style={styles.detailItem}>
                                            <MaterialCommunityIcons name="calendar" size={16} color={colors.textMuted} />
                                            <Text style={styles.detailText}>{app.duration}</Text>
                                        </View>
                                    </View>

                                    {app.last_pass_id && (
                                        <View style={styles.lastPassInfo}>
                                            <MaterialCommunityIcons name="history" size={14} color={colors.textMuted} />
                                            <Text style={styles.lastPassText}>
                                                Last Pass: {app.last_pass_id} ({app.last_pass_start_date} to {app.last_pass_end_date})
                                            </Text>
                                        </View>
                                    )}

                                    {app.status === 'pending' && (
                                        <View style={styles.actionButtons}>
                                            <TouchableOpacity
                                                style={[styles.actionBtn, styles.rejectBtn]}
                                                onPress={() => {
                                                    setSelectedApp(app)
                                                    setActionType('rejected')
                                                }}
                                            >
                                                <MaterialCommunityIcons name="close" size={18} color={colors.error} />
                                                <Text style={[styles.actionText, { color: colors.error }]}>Reject</Text>
                                            </TouchableOpacity>
                                            <TouchableOpacity
                                                style={[styles.actionBtn, styles.approveBtn]}
                                                onPress={() => {
                                                    setSelectedApp(app)
                                                    setActionType('approved')
                                                }}
                                            >
                                                <MaterialCommunityIcons name="check" size={18} color="#fff" />
                                                <Text style={styles.approveText}>Approve</Text>
                                            </TouchableOpacity>
                                        </View>
                                    )}

                                    {app.collection_room && (
                                        <View style={styles.roomBadge}>
                                            <MaterialCommunityIcons name="office-building" size={14} color={colors.success} />
                                            <Text style={styles.roomText}>Collect from: {app.collection_room}</Text>
                                        </View>
                                    )}
                                </Card.Content>
                            </Card>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* Action Popup Modal */}
            <Modal
                visible={!!selectedApp}
                transparent
                animationType="fade"
                onRequestClose={() => setSelectedApp(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Title>{actionType === 'approved' ? 'Approve Application' : 'Reject Application'}</Title>
                        <Paragraph style={styles.modalSub}>
                            Application #{selectedApp?.id.substring(0, 8)}
                        </Paragraph>

                        {/* Student Details Section */}
                        <View style={styles.studentInfoBox}>
                            <Text style={styles.infoTitle}>Student Details</Text>
                            <View style={styles.infoGrid}>
                                <View style={styles.infoCol}>
                                    <Text style={styles.infoLabel}>Name</Text>
                                    <Text style={styles.infoValue}>{selectedApp?.profiles?.full_name}</Text>
                                </View>
                                <View style={styles.infoCol}>
                                    <Text style={styles.infoLabel}>Roll No</Text>
                                    <Text style={styles.infoValue}>{selectedApp?.profiles?.roll_number}</Text>
                                </View>
                            </View>
                            <View style={styles.infoGrid}>
                                <View style={styles.infoCol}>
                                    <Text style={styles.infoLabel}>Department</Text>
                                    <Text style={styles.infoValue}>{selectedApp?.profiles?.department}</Text>
                                </View>
                                <View style={styles.infoCol}>
                                    <Text style={styles.infoLabel}>Year</Text>
                                    <Text style={styles.infoValue}>{selectedApp?.profiles?.year}</Text>
                                </View>
                            </View>
                            <View style={styles.infoCol}>
                                <Text style={styles.infoLabel}>Address</Text>
                                <Text style={styles.infoValue}>{selectedApp?.profiles?.home_address}</Text>
                            </View>
                        </View>

                        {actionType === 'approved' ? (
                            <TextInput
                                label="Collection Room No."
                                placeholder="e.g. Room 102, Admin Block"
                                value={roomNo}
                                onChangeText={setRoomNo}
                                mode="outlined"
                                style={styles.modalInput}
                                outlineColor={colors.surfaceLight}
                            />
                        ) : (
                            <TextInput
                                label="Rejection Reason"
                                placeholder="e.g. Incomplete documents"
                                value={rejectReason}
                                onChangeText={setRejectReason}
                                mode="outlined"
                                multiline
                                numberOfLines={4}
                                style={styles.modalInput}
                                outlineColor={colors.surfaceLight}
                            />
                        )}

                        <View style={styles.modalButtons}>
                            <Button
                                mode="text"
                                onPress={() => setSelectedApp(null)}
                                textColor={colors.textMuted}
                            >
                                Cancel
                            </Button>
                            <Button
                                mode="contained"
                                onPress={handleProcessApplication}
                                loading={isSubmitting}
                                disabled={isSubmitting}
                                buttonColor={actionType === 'approved' ? colors.success : colors.error}
                            >
                                {actionType === 'approved' ? 'Confirm Approval' : 'Submit Rejection'}
                            </Button>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        paddingTop: 60,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.lg,
        borderBottomLeftRadius: borderRadius.xl,
        borderBottomRightRadius: borderRadius.xl,
        backgroundColor: colors.primaryDark,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    greeting: {
        fontSize: 14,
        color: colors.accent,
        fontWeight: '600',
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    logoutBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsRow: {
        flexDirection: 'row',
        marginHorizontal: -spacing.xs,
    },
    statCard: {
        flex: 1,
        margin: spacing.xs,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        alignItems: 'center',
    },
    statIcon: {
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    statCount: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    statLabel: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    content: {
        flex: 1,
    },
    innerContent: {
        padding: spacing.lg,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    sectionCount: {
        fontSize: 14,
        color: colors.textMuted,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: spacing.xxl,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginTop: spacing.md,
    },
    emptySubtitle: {
        fontSize: 14,
        color: colors.textMuted,
        marginTop: spacing.xs,
    },
    applicationCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.md,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.md,
    },
    appIdContainer: {},
    appId: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    appDate: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: 2,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
    },
    statusText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#fff',
        marginLeft: 4,
    },
    routeSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.md,
        padding: spacing.sm,
        backgroundColor: colors.surfaceLight,
        borderRadius: borderRadius.md,
    },
    routePoint: {
        flex: 1,
        alignItems: 'center',
    },
    routeDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginBottom: spacing.xs,
    },
    routeStation: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.textPrimary,
        textAlign: 'center',
    },
    routeLineHorizontal: {
        width: 40,
        height: 2,
        backgroundColor: colors.textMuted,
    },
    detailsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: spacing.md,
    },
    lastPassInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceLight,
        padding: spacing.xs,
        borderRadius: borderRadius.sm,
        marginBottom: spacing.md,
    },
    lastPassText: {
        fontSize: 12,
        color: colors.textSecondary,
        marginLeft: 4,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: spacing.lg,
    },
    detailText: {
        fontSize: 13,
        color: colors.textSecondary,
        marginLeft: spacing.xs,
    },
    actionButtons: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: colors.surfaceLight,
        paddingTop: spacing.md,
        marginTop: spacing.sm,
    },
    actionBtn: {
        flex: 1,
        marginHorizontal: spacing.xs,
    },
    rejectBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.sm,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.error,
    },
    actionText: {
        fontSize: 14,
        fontWeight: '600',
        marginLeft: spacing.xs,
    },
    approveBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.sm,
        borderRadius: borderRadius.md,
        backgroundColor: colors.success,
    },
    approveText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
        marginLeft: spacing.xs,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.7)',
        justifyContent: 'center',
        padding: spacing.xl,
    },
    modalContent: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        padding: spacing.xl,
    },
    modalSub: {
        color: colors.textSecondary,
        marginBottom: spacing.lg,
    },
    modalInput: {
        backgroundColor: colors.surfaceLight,
        marginBottom: spacing.xl,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    roomBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.md,
        padding: spacing.sm,
        backgroundColor: 'rgba(0,200,83,0.1)',
        borderRadius: borderRadius.md,
    },
    roomText: {
        color: colors.success,
        fontSize: 13,
        fontWeight: 'bold',
        marginLeft: spacing.sm,
    },
    quickActions: {
        marginBottom: spacing.lg,
    },
    actionCard: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    actionIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    actionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    actionSubtitle: {
        fontSize: 12,
        color: colors.textSecondary,
    },
    studentNameHeader: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.accent,
        marginTop: 2,
    },
    studentInfoBox: {
        backgroundColor: colors.surfaceLight,
        borderRadius: borderRadius.md,
        padding: spacing.md,
        marginBottom: spacing.lg,
    },
    infoTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
        paddingBottom: 4,
    },
    infoGrid: {
        flexDirection: 'row',
        marginBottom: spacing.sm,
    },
    infoCol: {
        flex: 1,
    },
    infoLabel: {
        fontSize: 10,
        color: colors.textMuted,
        textTransform: 'uppercase',
    },
    infoValue: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.textPrimary,
    },
})
