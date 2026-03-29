import React, { useEffect, useState, useRef } from 'react'
import { View, StyleSheet, FlatList, ScrollView, RefreshControl, TouchableOpacity, StatusBar, Dimensions, Modal, Alert, Platform, Animated } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { Text, Card, Title, Paragraph, ActivityIndicator, TextInput, Button, Switch } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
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
            case 'collected': return { bg: colors.primary, icon: 'check-all' }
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
    const [timeslot, setTimeslot] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [intakeOpen, setIntakeOpen] = useState(true)

    async function fetchSettings() {
        try {
            const { data, error } = await supabase
                .from('app_settings')
                .select('value')
                .eq('id', 'concession_intake_open')
                .single()
            if (!error && data) {
                setIntakeOpen(data.value)
            }
        } catch (e) {
            console.error('Failed to fetch settings:', e)
        }
    }

    async function toggleIntake() {
        const newValue = !intakeOpen
        setIntakeOpen(newValue)
        try {
            await supabase
                .from('app_settings')
                .update({ value: newValue })
                .eq('id', 'concession_intake_open')
            Alert.alert('Success', `Application intake is now ${newValue ? 'OPEN' : 'CLOSED'}`)
        } catch (e: any) {
            console.error('Failed to update setting:', e)
            setIntakeOpen(!newValue) // Revert
            Alert.alert('Error', 'Failed to update intake status')
        }
    }

    async function fetchConcessions() {
        setLoading(true)
        console.log('Fetching concessions for admin profile:', profile?.id, 'Role:', profile?.role)
        try {
            // Diagnostic check: Verify role in DB directly
            if (profile?.id) {
                const { data: dbProfile } = await supabase.from('profiles').select('role').eq('id', profile.id).single()
                if (dbProfile && dbProfile.role !== 'admin') {
                    Alert.alert('Role Mismatch', `Your database role is '${dbProfile.role}' but you are in Admin Dashboard. You may not see data due to security policies.`)
                }
            }

            const { data, error, count } = await supabase
                .from('concessions')
                .select('*, profiles:student_id(*)', { count: 'exact' })
                .order('created_at', { ascending: false })
                .range(0, 1000)

            // FALLBACK DEBUG: If main query returns 0, try simple query
            if (!data || data.length === 0) {
                console.log("Main query returned 0. Trying simple query without Join...")
                const { data: simpleData, error: simpleError } = await supabase
                    .from('concessions')
                    .select('*')
                    .range(0, 10)

                if (simpleData && simpleData.length > 0) {
                    Alert.alert("Join Error Detected", `Main query failed to join profiles, but ${simpleData.length} raw concessions exist. Check foreign keys.`)
                    console.log("Simple Data sample:", simpleData[0])
                } else {
                    console.log("Simple query also returned 0 or error:", simpleError)
                }
            }

            if (error) {
                console.error('Supabase Error:', error)
                Alert.alert('Database Error', error.message)
            } else {
                console.log('Query result:', { count: data?.length, total: count })
                setConcessions(data as Concession[] || [])

                // Alert if empty or mismatch to help debug
                if (data && count && data.length < count) {
                    Alert.alert(
                        'Hidden Applications Detected',
                        `The database has ${count} applications, but you can only see ${data.length}. \n\nThis usually means Row-Level Security (RLS) policies are blocking your access.\n\nPlease run the RLS fix script in Supabase SQL Editor.`
                    )
                    console.warn(`RLS Mismatch: Total ${count}, Visible ${data.length}`)
                }
            }
        } catch (e: any) {
            console.error('Unexpected error in fetchConcessions:', e)
            Alert.alert('Error', e.message)
        }
        setLoading(false)
    }

    const onRefresh = async () => {
        setRefreshing(true)
        await fetchConcessions()
        setRefreshing(false)
    }

    useEffect(() => {
        fetchSettings()
        fetchConcessions()

        // Subscribe to real-time changes
        const channel = supabase
            .channel('admin-concessions')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'concessions' }, (payload) => {
                console.log('Realtime update received:', payload)
                // Fetch again to ensure we get joined profile data properly
                fetchConcessions()
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    async function handleProcessApplication() {
        if (!selectedApp || !actionType) return

        if (actionType === 'approved' && !roomNo) {
            Alert.alert('Error', 'Please enter a Room Number for collection')
            return
        }
        if (actionType === 'approved' && !timeslot) {
            Alert.alert('Error', 'Please enter a Timeslot for collection')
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
                updatePayload.timeslot = timeslot
                updatePayload.remarks = `Approved. Collect from: ${roomNo} at ${timeslot}`
            } else {
                updatePayload.remarks = rejectReason
            }

            console.log('Update Payload:', JSON.stringify(updatePayload, null, 2))

            const { error } = await supabase
                .from('concessions')
                .update(updatePayload)
                .eq('id', selectedApp.id)

            if (error) throw error

            Alert.alert('Success', `Application ${actionType} successfully!`)
            setSelectedApp(null)
            setRoomNo('')
            setTimeslot('')
            setRejectReason('')
            fetchConcessions()
        } catch (e: any) {
            console.error('Update Failed:', e)
            Alert.alert('Error', e.message || 'An error occurred during update')
        } finally {
            setIsSubmitting(false)
        }
    }

    async function handleMarkCollected(app: Concession) {
        // Alert.alert callbacks don't work on React Native Web — use window.confirm
        let confirmed = false
        if (Platform.OS === 'web') {
            confirmed = window.confirm('Has the student collected the pass?')
        } else {
            confirmed = await new Promise<boolean>((resolve) => {
                Alert.alert(
                    'Confirm Collection',
                    'Has the student collected the pass?',
                    [
                        { text: 'Not Collected', style: 'cancel', onPress: () => resolve(false) },
                        { text: 'Collected', onPress: () => resolve(true) }
                    ]
                )
            })
        }

        if (!confirmed) return

        try {
            const timestamp = new Date().toISOString()
            const newRemarks = `Collected at: ${timestamp} | ${app.remarks || ''}`

            console.log('[MarkCollected] Updating concession:', app.id)
            console.log('[MarkCollected] New remarks:', newRemarks)

            const { data, error } = await supabase
                .from('concessions')
                .update({
                    remarks: newRemarks,
                })
                .eq('id', app.id)
                .select()

            if (error) {
                console.error('[MarkCollected] Update error:', error)
                throw error
            }

            console.log('[MarkCollected] Update result:', data)

            if (!data || data.length === 0) {
                console.error('[MarkCollected] WARNING: Update returned empty — RLS may be blocking the update!')
                if (Platform.OS === 'web') {
                    window.alert('Warning: Update may not have saved. Check Supabase RLS policies.')
                } else {
                    Alert.alert('Warning', 'Update may not have saved. Check Supabase RLS policies.')
                }
                return
            }

            // Verify
            const { data: verifyData } = await supabase
                .from('concessions')
                .select('id, remarks, status')
                .eq('id', app.id)
                .single()

            console.log('[MarkCollected] Verified:', verifyData?.status, verifyData?.remarks?.substring(0, 60))

            if (Platform.OS === 'web') {
                window.alert('Marked as collected! Student cannot submit for 10 minutes.')
            } else {
                Alert.alert('Success', 'Marked as collected! Student cannot submit for 10 minutes.')
            }
            fetchConcessions()
        } catch (e: any) {
            console.error('[MarkCollected] Error:', e)
            if (Platform.OS === 'web') {
                window.alert('Error: ' + e.message)
            } else {
                Alert.alert('Error', e.message)
            }
        }
    }

    const pendingCount = concessions.filter(a => a.status === 'pending').length
    const approvedCount = concessions.filter(a => a.status === 'approved').length
    const rejectedCount = concessions.filter(a => a.status === 'rejected').length

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            <ScrollView
                style={[styles.content, Platform.OS === 'web' ? { overflowY: 'auto', height: '100%' } as any : null]}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} colors={[colors.accent]} progressBackgroundColor={colors.surface} />}
                showsVerticalScrollIndicator={Platform.OS === 'web'}
            >
                {/* Header */}
                <LinearGradient
                    colors={[colors.primary, colors.primaryDark, '#2D1066']}
                    style={styles.header}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                >
                    <View style={styles.headerDecor1} />
                    <View style={styles.headerDecor2} />
                    <View style={styles.headerDecor3} />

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
                                <MaterialCommunityIcons name="database-search" size={22} color="#FFFFFF" />
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => navigation.navigate('EventManagement' as never)}
                                style={[styles.logoutBtn, { marginRight: spacing.sm }]}
                            >
                                <MaterialCommunityIcons name="calendar-edit" size={22} color="#FFFFFF" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => signOut()} style={styles.logoutBtn}>
                                <MaterialCommunityIcons name="logout" size={22} color="#FFFFFF" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Quick Actions */}
                    <View style={styles.quickActions}>
                        <TouchableOpacity
                            style={styles.actionCard}
                            onPress={() => navigation.navigate('EventManagement' as never)}
                            activeOpacity={0.85}
                        >
                            <View style={[styles.actionIcon, { backgroundColor: colors.primaryLight + '20' }]}>
                                <MaterialCommunityIcons name="calendar-plus" size={22} color={colors.primaryLight} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.actionTitle}>Manage Events</Text>
                                <Text style={styles.actionSubtitle}>Add or remove campus events</Text>
                            </View>
                            <View style={styles.actionArrow}>
                                <MaterialCommunityIcons name="chevron-right" size={16} color={colors.accent} />
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionCard, { marginTop: spacing.sm }]}
                            onPress={() => navigation.navigate('NoticeManagement' as never)}
                            activeOpacity={0.85}
                        >
                            <View style={[styles.actionIcon, { backgroundColor: colors.warning + '20' }]}>
                                <MaterialCommunityIcons name="bell-ring" size={22} color={colors.warning} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.actionTitle}>Post Notices</Text>
                                <Text style={styles.actionSubtitle}>Send important updates to students</Text>
                            </View>
                            <View style={styles.actionArrow}>
                                <MaterialCommunityIcons name="chevron-right" size={16} color={colors.warning} />
                            </View>
                        </TouchableOpacity>
                    </View>

                    {/* Stats Row */}
                    <View style={styles.statsRow}>
                        <StatCard icon="clock-outline" count={pendingCount} label="Pending" color={colors.warning} />
                        <StatCard icon="check-circle" count={approvedCount} label="Approved" color={colors.success} />
                        <StatCard icon="close-circle" count={rejectedCount} label="Rejected" color={colors.error} />
                    </View>

                    {/* Intake Toggle */}
                    <View style={styles.intakeToggleContainer}>
                        <View style={styles.intakeToggleText}>
                            <MaterialCommunityIcons name="train" size={24} color={intakeOpen ? colors.success : colors.error} />
                            <View style={{ marginLeft: spacing.sm }}>
                                <Text style={styles.intakeToggleTitle}>Concession Intake</Text>
                                <Text style={styles.intakeToggleStatus}>{intakeOpen ? 'Currently Accepting Applications' : 'Applications Paused'}</Text>
                            </View>
                        </View>
                        <Switch
                            value={intakeOpen}
                            onValueChange={toggleIntake}
                            color={colors.success}
                        />
                    </View>
                </LinearGradient>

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
                        concessions.map((app) => {
                            // Extract collection room from col name or remarks
                            let collectionRoom = app.collection_room
                            if (!collectionRoom && app.remarks && app.remarks.includes('Collect from:')) {
                                const parts = app.remarks.split('Collect from:')
                                if (parts.length > 1) {
                                    collectionRoom = parts[1].trim()
                                }
                            }
                            return (
                                <View key={app.id} style={{ marginBottom: spacing.md }}>
                                    <Card style={styles.applicationCard}>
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

                                            {!!app.last_pass_id && (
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

                                            {app.status === 'approved' && !app.remarks?.includes('Collected at:') && (
                                                <View style={styles.actionButtons}>
                                                    <TouchableOpacity
                                                        style={[styles.actionBtn, styles.approveBtn, { backgroundColor: colors.primary }]}
                                                        onPress={() => handleMarkCollected(app)}
                                                    >
                                                        <MaterialCommunityIcons name="check-all" size={18} color="#fff" />
                                                        <Text style={styles.approveText}>Mark Collected</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            )}

                                            {!!collectionRoom && (
                                                <View style={styles.roomBadge}>
                                                    <MaterialCommunityIcons name="office-building" size={14} color={colors.success} />
                                                    <Text style={styles.roomText}>Collect from: {collectionRoom}</Text>
                                                </View>
                                            )}
                                        </Card.Content>
                                    </Card>
                                </View>
                            )
                        })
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
                            <View style={styles.infoCol}>
                                <Text style={styles.infoLabel}>Nearest Station</Text>
                                <Text style={styles.infoValue}>{selectedApp?.profiles?.nearest_station || 'N/A'}</Text>
                            </View>
                        </View>

                        {actionType === 'approved' ? (
                            <>
                                <TextInput
                                    label="Collection Room No."
                                    placeholder="e.g. Room 102, Admin Block"
                                    value={roomNo}
                                    onChangeText={setRoomNo}
                                    mode="outlined"
                                    style={styles.modalInput}
                                    outlineColor={colors.surfaceLight}
                                />
                                <TextInput
                                    label="Collection Timeslot"
                                    placeholder="e.g. 10:00 AM - 12:00 PM"
                                    value={timeslot}
                                    onChangeText={setTimeslot}
                                    mode="outlined"
                                    style={styles.modalInput}
                                    outlineColor={colors.surfaceLight}
                                />
                            </>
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
        ...Platform.select({
            web: { height: '100vh' as any, overflow: 'hidden' as any },
            default: {},
        }),
    },
    header: {
        paddingTop: Platform.OS === 'web' ? 28 : 60,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.lg,
        borderBottomLeftRadius: borderRadius.xxxl,
        borderBottomRightRadius: borderRadius.xxxl,
        overflow: 'hidden',
    },
    headerDecor1: {
        position: 'absolute', top: -50, right: -40,
        width: 180, height: 180, borderRadius: 90,
        backgroundColor: 'rgba(255,255,255,0.06)',
    },
    headerDecor2: {
        position: 'absolute', bottom: -10, left: -50,
        width: 140, height: 140, borderRadius: 70,
        backgroundColor: 'rgba(255,255,255,0.04)',
    },
    headerDecor3: {
        position: 'absolute', top: 60, right: 60,
        width: 50, height: 50, borderRadius: 25,
        backgroundColor: 'rgba(255,255,255,0.03)',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    greeting: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.65)',
        fontWeight: '600',
    },
    userName: {
        fontSize: 26,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: -0.5,
        marginTop: 2,
    },
    logoutBtn: {
        width: 42,
        height: 42,
        borderRadius: 14,
        backgroundColor: 'rgba(255,255,255,0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    statsRow: {
        flexDirection: 'row',
        marginHorizontal: -spacing.xs,
    },
    statCard: {
        flex: 1,
        margin: spacing.xs,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: borderRadius.xl,
        padding: spacing.md,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    statIcon: {
        width: 40,
        height: 40,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.xs,
    },
    statCount: {
        fontSize: 22,
        fontWeight: '800',
        color: '#FFFFFF',
    },
    statLabel: {
        fontSize: 10,
        color: 'rgba(255,255,255,0.6)',
        fontWeight: '600',
        marginTop: 1,
    },
    content: {
        flex: 1,
        minHeight: 0,
        ...Platform.select({
            web: { overflow: 'auto' as any },
            default: {},
        }),
    },
    innerContent: {
        padding: spacing.lg,
    },
    intakeToggleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        marginTop: spacing.sm,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    intakeToggleText: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    intakeToggleTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    intakeToggleStatus: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.7)',
        marginTop: 2,
    },
    scrollContent: {
        paddingBottom: 100,
        flexGrow: 1,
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
        borderWidth: 1,
        borderColor: colors.purpleBorder,
        ...Platform.select({
            web: { boxShadow: '0 2px 12px rgba(124, 58, 237, 0.06)' },
            default: { elevation: 2, shadowColor: colors.accent, shadowOpacity: 0.08 }
        }),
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
        borderWidth: 1,
        borderColor: colors.purpleBorder,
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
        borderTopColor: colors.purpleBorder,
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
        backgroundColor: 'rgba(74, 26, 138, 0.4)',
        justifyContent: 'center',
        padding: spacing.xl,
    },
    modalContent: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        padding: spacing.xl,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
        ...Platform.select({
            web: { boxShadow: '0 8px 32px rgba(124, 58, 237, 0.15)' },
            default: { elevation: 16 }
        }),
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
        backgroundColor: 'rgba(16,185,129,0.08)',
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: 'rgba(16,185,129,0.2)',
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
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: borderRadius.xl,
        padding: spacing.md + 2,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.08)',
    },
    actionIcon: {
        width: 44,
        height: 44,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    actionArrow: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    actionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    actionSubtitle: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.6)',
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
        borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    infoTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.purpleBorder,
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

