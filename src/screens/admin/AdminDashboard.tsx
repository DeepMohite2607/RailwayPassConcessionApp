import React, { useEffect, useState, useRef } from 'react'
import { View, StyleSheet, FlatList, ScrollView, RefreshControl, TouchableOpacity, StatusBar, Dimensions, Modal, Alert, Platform, Animated } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { Text, Card, Title, Paragraph, ActivityIndicator, TextInput, Button, Switch } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useAuthStore } from '../../context/useAuthStore'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'
import { Concession } from '../../types'

const { width, height } = Dimensions.get('window')
const IS_LARGE_SCREEN = width > 768

const styles = StyleSheet.create({
    container: {
        flex: 1, backgroundColor: colors.background,
        ...Platform.select({ web: { height: '100vh' as any, overflow: 'hidden' as any, display: 'flex' as any }, default: {} }),
    },
    statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    statusText: { fontSize: 11, fontWeight: '700', color: '#fff', marginLeft: 4 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
    emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 60 },
    emptyTitle: { fontSize: 16, color: colors.textMuted, marginTop: 15, fontWeight: '600' },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },

    modalOverlay: { flex: 1, backgroundColor: 'rgba(30,27,75,0.6)', justifyContent: 'center', alignItems: 'center', padding: spacing.lg },
    modalContent: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xxl, padding: spacing.xl,
        width: '100%', maxWidth: 500, borderWidth: 1.5, borderColor: colors.border,
        ...Platform.select({
            web: { boxShadow: '0 20px 60px rgba(99,103,255,0.15)' },
            default: { elevation: 20 },
        }),
    },
    modalSub: { color: colors.textSecondary, marginBottom: spacing.lg },
    modalInput: { backgroundColor: colors.surfaceLight, marginBottom: spacing.xl },
    modalButtons: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },

    // Web Shell Styles
    mainWrapper: { flex: 1, flexDirection: 'row' },
    sidebar: {
        width: 260, backgroundColor: '#1E1B4B', padding: spacing.lg,
        borderRightWidth: 1, borderRightColor: 'rgba(255,255,255,0.1)',
    },
    sidebarHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 40, marginTop: 10 },
    sidebarLogo: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    sidebarTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
    sidebarNav: { flex: 1 },
    navItem: {
        flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, marginBottom: 8,
    },
    navItemActive: { backgroundColor: 'rgba(255,255,255,0.08)' },
    navText: { color: 'rgba(255,255,255,0.6)', fontSize: 15, fontWeight: '600', marginLeft: 12 },
    navTextActive: { color: '#fff' },
    sidebarFooter: { flexDirection: 'row', alignItems: 'center', paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
    logoutLabel: { color: 'rgba(255,255,255,0.4)', fontSize: 14, fontWeight: '600', marginLeft: 10 },

    mainContent: { 
        flex: 1, backgroundColor: colors.background,
        ...Platform.select({ web: { height: '100vh' as any, display: 'flex' as any, flexDirection: 'column' as any } }),
    },
    topBar: {
        height: 80, backgroundColor: colors.surface, flexDirection: 'row',
        alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 30,
        borderBottomWidth: 1, borderBottomColor: colors.border,
        ...Platform.select({ web: { position: 'relative' as any, zIndex: 10 } }),
    },
    topBarLeft: {},
    pageTitle: { fontSize: 20, fontWeight: '800', color: colors.textPrimary },
    pageSubtitle: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
    topBarRight: { flexDirection: 'row', alignItems: 'center' },
    topStat: { alignItems: 'flex-end', marginHorizontal: 20 },
    topStatCount: { fontSize: 18, fontWeight: '800', color: colors.primary },
    topStatLabel: { fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' },
    topStatDivider: { width: 1, height: 30, backgroundColor: colors.border },
    adminAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.purpleTint, justifyContent: 'center', alignItems: 'center', marginLeft: 10 },

    contentScroll: { flex: 1 },
    scrollContent: { padding: IS_LARGE_SCREEN ? 30 : 20, paddingBottom: 100 },
    
    // Mobile Dashboard
    mobileHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    greeting: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },
    userName: { fontSize: 24, fontWeight: '800', color: colors.textPrimary },
    mobileLogout: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.surface, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.border },

    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', margin: -8, marginBottom: 20 },
    statCard: {
        flex: 1, minWidth: IS_LARGE_SCREEN ? 180 : '45%', margin: 8,
        backgroundColor: colors.surface, borderRadius: borderRadius.xl, padding: 20,
        borderWidth: 1, borderColor: colors.border,
        ...Platform.select({ web: { boxShadow: '0 4px 12px rgba(0,0,0,0.03)' } }),
    },
    statIcon: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    statCount: { fontSize: 28, fontWeight: '800', color: colors.textPrimary },
    statLabel: { fontSize: 13, color: colors.textMuted, fontWeight: '600' },

    settingsRow: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        backgroundColor: colors.surface, borderRadius: borderRadius.xl, padding: 20,
        marginBottom: 25, borderWidth: 1, borderColor: colors.border,
    },
    settingInfo: { flexDirection: 'row', alignItems: 'center' },
    settingTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary, marginLeft: 12 },

    listContainer: { flexDirection: IS_LARGE_SCREEN ? 'row' : 'column', flexWrap: 'wrap', margin: -10 },
    cardWrapper: { width: IS_LARGE_SCREEN ? '33.33%' : '100%', padding: 10 },
    applicationCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xl,
        borderWidth: 1, borderColor: colors.border, padding: 5,
    },
    studentName: { fontSize: 16, fontWeight: '800', color: colors.textPrimary },
    appMetadata: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
    routeBox: {
        backgroundColor: colors.surfaceLight, borderRadius: borderRadius.lg, padding: 15,
        marginVertical: 15, borderStyle: 'dashed', borderWidth: 1, borderColor: colors.border,
    },
    routeInfo: { flexDirection: 'row', alignItems: 'center' },
    routePin: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
    routeStationText: { fontSize: 13, fontWeight: '600', color: colors.textPrimary },
    routeLine: { width: 2, height: 10, backgroundColor: colors.border, marginLeft: 3, marginVertical: 4 },
    tagContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 15 },
    tag: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceLight,
        paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
    },
    tagText: { fontSize: 12, color: colors.textSecondary, fontWeight: '600', marginLeft: 6, textTransform: 'capitalize' },
    
    actionRow: { flexDirection: 'row', gap: 10, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 15 },
    btnReject: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: colors.error, alignItems: 'center' },
    btnRejectText: { color: colors.error, fontWeight: '700', fontSize: 14 },
    btnApprove: { flex: 1, borderRadius: 10, overflow: 'hidden' },
    btnGradient: { padding: 12, alignItems: 'center' },
    btnApproveText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    btnCollect: { backgroundColor: colors.primary, padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 10 },
    btnCollectText: { color: '#fff', fontWeight: '700', fontSize: 14 },

    studentInfoBox: { padding: 15, backgroundColor: colors.surfaceLight, borderRadius: 12, marginBottom: 20 },
    infoTitle: { fontSize: 14, fontWeight: '700', marginBottom: 10, color: colors.textPrimary },
    infoGrid: { flexDirection: 'row', marginBottom: 10 },
    infoCol: { flex: 1 },
    infoLabel: { fontSize: 10, color: colors.textMuted, textTransform: 'uppercase' },
    infoValue: { fontSize: 14, fontWeight: '600' },

    // Dynamic views
    analyticsContainer: { flex: 1 },
    analyticsCard: {
        backgroundColor: colors.surface,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: colors.border,
        marginTop: 16,
    },
    analyticsCardTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: 12,
    },
    statusBarRow: { marginBottom: 12 },
    statusBarHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    statusBarLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
    statusBarValue: { fontSize: 13, color: colors.textPrimary, fontWeight: '700' },
    statusBarTrack: {
        width: '100%',
        height: 10,
        borderRadius: 6,
        backgroundColor: colors.surfaceLight,
        overflow: 'hidden',
    },
    statusBarFill: { height: '100%', borderRadius: 6 },
    monthlyChartWrap: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        height: 180,
        marginTop: 8,
    },
    monthBarCol: {
        width: '15%',
        alignItems: 'center',
    },
    monthBarCount: {
        fontSize: 11,
        fontWeight: '700',
        color: colors.textSecondary,
        marginBottom: 6,
    },
    monthBarTrack: {
        width: 24,
        height: 120,
        borderRadius: 8,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    monthBarFill: {
        width: '100%',
        backgroundColor: colors.primary,
        borderRadius: 8,
        minHeight: 4,
    },
    monthBarLabel: {
        marginTop: 8,
        fontSize: 11,
        fontWeight: '700',
        color: colors.textMuted,
    },
    placeholderCard: {
        backgroundColor: colors.surface, borderRadius: 20, padding: 40,
        alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed',
        borderWidth: 2, borderColor: colors.border, marginTop: 20,
    },
    placeholderText: { fontSize: 14, color: colors.textMuted, marginTop: 15, fontWeight: '500' },
    settingsContainer: { flex: 1 },
    settingDetailCard: { backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
    settingsRowNoMargin: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 10 },
    settingTitleLarge: { fontSize: 16, fontWeight: '700', color: colors.textPrimary },
    settingSubtitle: { fontSize: 12, color: colors.textMuted, marginTop: 4 },
    tabContainer: { flex: 1 },
    inlineFormCard: { backgroundColor: colors.surface, borderRadius: 16, marginBottom: 25, borderWidth: 1, borderColor: colors.border, elevation: 4 },
    filePickerBtn: {
        minHeight: 50,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        backgroundColor: colors.surfaceLight,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        marginBottom: 10,
    },
    filePickerText: {
        marginLeft: 8,
        fontSize: 13,
        fontWeight: '600',
        color: colors.textPrimary,
    },
    priorityTab: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: colors.border },
    priorityTabText: { fontSize: 10, fontWeight: '700', color: colors.textSecondary },
    wholeDayBtn: { height: 50, marginTop: 6, paddingHorizontal: 12, borderRadius: 8, borderWidth: 1, borderColor: colors.primary, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface },
    wholeDayText: { fontSize: 12, fontWeight: '700', color: colors.primary, marginLeft: 6 },
    ampmBtn: { height: 50, width: 60, marginTop: 6, borderRadius: 8, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: colors.border },
    routeBoxSmall: { backgroundColor: colors.surfaceLight, borderRadius: 8, padding: 8, marginTop: 10 },
    routeTextSmall: { fontSize: 12, fontWeight: '600', color: colors.textSecondary },
    btnCollectPast: { backgroundColor: colors.primary, padding: 8, borderRadius: 6, marginTop: 10, alignItems: 'center' },
    btnCollectTextSmall: { color: '#fff', fontSize: 12, fontWeight: '700' },
    emptySubtitle: { fontSize: 14, color: colors.textMuted, marginTop: 8, textAlign: 'center' },
    sectionCount: { fontSize: 12, fontWeight: '700', color: colors.primary, backgroundColor: colors.surfaceLight, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginLeft: 10 },
})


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
    const [showEventForm, setShowEventForm] = useState(false)
    const [showNoticeForm, setShowNoticeForm] = useState(false)

    // Form states for Events/Notices
    const [eventTitle, setEventTitle] = useState('')
    const [eventDesc, setEventDesc] = useState('')
    const [eventImageFile, setEventImageFile] = useState<any | null>(null)
    const [eventImageName, setEventImageName] = useState('')
    const [noticeTitle, setNoticeTitle] = useState('')
    const [noticeContent, setNoticeContent] = useState('')
    const [noticePriority, setNoticePriority] = useState('normal')

    const [events, setEvents] = useState<any[]>([])
    const [notices, setNotices] = useState<any[]>([])

    useEffect(() => {
        if (selectedApp && actionType === 'approved') {
            setTimeslot('10:00 AM');
        }
    }, [selectedApp, actionType]);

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

            let payloadToSend: any = { ...updatePayload }
            let lastError: any = null

            for (let attempt = 0; attempt < 3; attempt++) {
                const { error } = await supabase
                    .from('concessions')
                    .update(payloadToSend)
                    .eq('id', selectedApp.id)

                if (!error) {
                    lastError = null
                    break
                }

                lastError = error
                const isMissingColumn = error?.code === 'PGRST204'
                const missingColumnMatch = typeof error?.message === 'string'
                    ? error.message.match(/Could not find the '([^']+)' column/)
                    : null
                const missingColumn = missingColumnMatch?.[1]

                if (!isMissingColumn || !missingColumn || !(missingColumn in payloadToSend)) {
                    break
                }

                // Retry without non-existent columns so approvals still work on older schemas.
                delete payloadToSend[missingColumn]

                if (actionType === 'approved') {
                    payloadToSend.remarks = `Approved. Collect from: ${roomNo} at ${timeslot}`
                }
            }

            if (lastError) throw lastError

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
    const collectedCount = concessions.filter(a => a.remarks?.includes('Collected at:')).length

    const [activeTab, setActiveTab] = useState<'applications' | 'analytics' | 'events' | 'notices' | 'past_applications' | 'settings'>('applications')

    const Sidebar = () => (
        <View style={styles.sidebar}>
            <View style={styles.sidebarHeader}>
                <View style={styles.sidebarLogo}>
                    <MaterialCommunityIcons name="train" size={28} color="#fff" />
                </View>
                <Text style={styles.sidebarTitle}>Admin Panel</Text>
            </View>

            <View style={styles.sidebarNav}>
                <TouchableOpacity 
                    style={[styles.navItem, activeTab === 'applications' && styles.navItemActive]}
                    onPress={() => setActiveTab('applications')}
                >
                    <MaterialCommunityIcons 
                        name="inbox-full" 
                        size={22} 
                        color={activeTab === 'applications' ? colors.primary : 'rgba(255,255,255,0.6)'} 
                    />
                    <Text style={[styles.navText, activeTab === 'applications' && styles.navTextActive]}>New Applications</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.navItem, activeTab === 'past_applications' && styles.navItemActive]}
                    onPress={() => setActiveTab('past_applications')}
                >
                    <MaterialCommunityIcons 
                        name="history" 
                        size={22} 
                        color={activeTab === 'past_applications' ? colors.primary : 'rgba(255,255,255,0.6)'} 
                    />
                    <Text style={[styles.navText, activeTab === 'past_applications' && styles.navTextActive]}>Past Applications</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.navItem, activeTab === 'analytics' && styles.navItemActive]}
                    onPress={() => setActiveTab('analytics')}
                >
                    <MaterialCommunityIcons 
                        name="chart-bar" 
                        size={22} 
                        color={activeTab === 'analytics' ? colors.primary : 'rgba(255,255,255,0.6)'} 
                    />
                    <Text style={[styles.navText, activeTab === 'analytics' && styles.navTextActive]}>Analytics</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.navItem, activeTab === 'events' && styles.navItemActive]}
                    onPress={() => setActiveTab('events')}
                >
                    <MaterialCommunityIcons 
                        name="calendar-edit" 
                        size={22} 
                        color={activeTab === 'events' ? colors.primary : 'rgba(255,255,255,0.6)'} 
                    />
                    <Text style={[styles.navText, activeTab === 'events' && styles.navTextActive]}>Events</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.navItem, activeTab === 'notices' && styles.navItemActive]}
                    onPress={() => setActiveTab('notices')}
                >
                    <MaterialCommunityIcons 
                        name="bell-ring" 
                        size={22} 
                        color={activeTab === 'notices' ? colors.primary : 'rgba(255,255,255,0.6)'} 
                    />
                    <Text style={[styles.navText, activeTab === 'notices' && styles.navTextActive]}>Notices</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                    style={[styles.navItem, activeTab === 'settings' && styles.navItemActive]}
                    onPress={() => setActiveTab('settings')}
                >
                    <MaterialCommunityIcons 
                        name="cog" 
                        size={22} 
                        color={activeTab === 'settings' ? colors.primary : 'rgba(255,255,255,0.6)'} 
                    />
                    <Text style={[styles.navText, activeTab === 'settings' && styles.navTextActive]}>Settings</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.sidebarFooter} onPress={() => signOut()}>
                <MaterialCommunityIcons name="logout" size={20} color="rgba(255,255,255,0.4)" />
                <Text style={styles.logoutLabel}>Sign Out</Text>
            </TouchableOpacity>
        </View>
    )

    const TopBar = () => (
        <View style={styles.topBar}>
            <View style={styles.topBarLeft}>
                <Text style={styles.pageTitle}>
                    {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Dashboard
                </Text>
                <Text style={styles.pageSubtitle}>Welcome back, {profile?.full_name}</Text>
            </View>
            <View style={styles.topBarRight}>
                <View style={styles.topStat}>
                    <Text style={styles.topStatCount}>{pendingCount}</Text>
                    <Text style={styles.topStatLabel}>Pending</Text>
                </View>
                <View style={styles.topStatDivider} />
                <View style={styles.topStat}>
                    <Text style={styles.topStatCount}>{approvedCount}</Text>
                    <Text style={styles.topStatLabel}>Approved</Text>
                </View>
                <TouchableOpacity style={styles.adminAvatar}>
                    <MaterialCommunityIcons name="shield-account" size={20} color={colors.primary} />
                </TouchableOpacity>
            </View>
        </View>
    )


    const renderApplications = () => (
        <>
            <View style={styles.statsGrid}>
                <StatCard icon="clock-outline" count={pendingCount} label="Pending" color={colors.warning} />
                <StatCard icon="check-circle" count={approvedCount} label="Approved" color={colors.success} />
                <StatCard icon="close-circle" count={rejectedCount} label="Rejected" color={colors.error} />
                <StatCard icon="check-all" count={collectedCount} label="Collected" color={colors.primary} />
            </View>

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>New (Pending) Applications</Text>
                <TouchableOpacity onPress={() => fetchConcessions()}>
                    <MaterialCommunityIcons name="refresh" size={20} color={colors.textMuted} />
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
            ) : concessions.filter(a => a.status === 'pending').length === 0 ? (
                <View style={styles.emptyState}>
                    <MaterialCommunityIcons name="check-all" size={64} color={colors.success} />
                    <Text style={styles.emptyTitle}>All Caught Up!</Text>
                    <Text style={styles.emptySubtitle}>No pending applications to review.</Text>
                </View>
            ) : (
                <View style={styles.listContainer}>
                    {concessions.filter(a => a.status === 'pending').map((app) => (
                        <View key={app.id} style={styles.cardWrapper}>
                            <Card style={styles.applicationCard}>
                                <Card.Content>
                                    <View style={styles.cardHeader}>
                                        <View>
                                            <Text style={styles.studentName}>{app.profiles?.full_name || 'Loading...'}</Text>
                                            <Text style={styles.appMetadata}>#{app.id.substring(0, 8)} • {new Date(app.created_at).toLocaleDateString()}</Text>
                                        </View>
                                        <StatusBadge status={app.status} />
                                    </View>

                                    <View style={styles.routeBox}>
                                        <View style={styles.routeInfo}>
                                            <View style={[styles.routePin, { backgroundColor: colors.primary }]} />
                                            <Text style={styles.routeStationText}>{app.from_station}</Text>
                                        </View>
                                        <View style={styles.routeLine} />
                                        <View style={styles.routeInfo}>
                                            <View style={[styles.routePin, { backgroundColor: colors.success }]} />
                                            <Text style={styles.routeStationText}>{app.to_station}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.tagContainer}>
                                        <View style={styles.tag}>
                                            <MaterialCommunityIcons name="train" size={14} color={colors.textMuted} />
                                            <Text style={styles.tagText}>{app.railway_line}</Text>
                                        </View>
                                        <View style={styles.tag}>
                                            <MaterialCommunityIcons name="star" size={14} color={colors.textMuted} />
                                            <Text style={styles.tagText}>{app.class_type}</Text>
                                        </View>
                                        <View style={styles.tag}>
                                            <MaterialCommunityIcons name="calendar" size={14} color={colors.textMuted} />
                                            <Text style={styles.tagText}>{app.duration}</Text>
                                        </View>
                                    </View>

                                    <View style={styles.actionRow}>
                                        <TouchableOpacity 
                                            style={styles.btnReject}
                                            onPress={() => { setSelectedApp(app); setActionType('rejected'); }}
                                        >
                                            <Text style={styles.btnRejectText}>Reject</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity 
                                            style={styles.btnApprove}
                                            onPress={() => { setSelectedApp(app); setActionType('approved'); }}
                                        >
                                            <LinearGradient colors={[colors.primary, colors.primaryDark]} style={styles.btnGradient}>
                                                <Text style={styles.btnApproveText}>Approve</Text>
                                            </LinearGradient>
                                        </TouchableOpacity>
                                    </View>
                                </Card.Content>
                            </Card>
                        </View>
                    ))}
                </View>
            )}
        </>
    )

    const renderPastApplications = () => (
        <View style={styles.tabContainer}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Application History</Text>
                <Text style={styles.sectionCount}>{concessions.filter(a => a.status !== 'pending').length}</Text>
            </View>

            <View style={styles.listContainer}>
                {concessions.filter(a => a.status !== 'pending').map((app) => (
                    <View key={app.id} style={styles.cardWrapper}>
                        <Card style={styles.applicationCard}>
                            <Card.Content>
                                <View style={styles.cardHeader}>
                                    <View>
                                        <Text style={styles.studentName}>{app.profiles?.full_name}</Text>
                                        <Text style={styles.appMetadata}>{new Date(app.created_at).toLocaleDateString()}</Text>
                                    </View>
                                    <StatusBadge status={app.status} />
                                </View>
                                <View style={styles.routeBoxSmall}>
                                    <Text style={styles.routeTextSmall}>{app.from_station} → {app.to_station}</Text>
                                </View>
                                {app.status === 'approved' && !app.remarks?.includes('Collected at:') && (
                                    <TouchableOpacity 
                                        style={styles.btnCollectPast}
                                        onPress={() => handleMarkCollected(app)}
                                    >
                                        <Text style={styles.btnCollectTextSmall}>Mark Collected</Text>
                                    </TouchableOpacity>
                                )}
                            </Card.Content>
                        </Card>
                    </View>
                ))}
            </View>
        </View>
    )

    const statusChart = [
        { label: 'Pending', value: pendingCount, color: colors.warning },
        { label: 'Approved', value: approvedCount, color: colors.success },
        { label: 'Rejected', value: rejectedCount, color: colors.error },
        { label: 'Collected', value: collectedCount, color: colors.primary },
    ]
    const maxStatusValue = Math.max(...statusChart.map((item) => item.value), 1)

    const monthlyTrend = (() => {
        const now = new Date()
        const months: Array<{ key: string; label: string; count: number }> = []
        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
            const label = d.toLocaleDateString(undefined, { month: 'short' })
            months.push({ key, label, count: 0 })
        }
        concessions.forEach((app) => {
            const d = new Date(app.created_at)
            if (isNaN(d.getTime())) return
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
            const month = months.find((m) => m.key === key)
            if (month) month.count += 1
        })
        return months
    })()
    const maxMonthlyCount = Math.max(...monthlyTrend.map((item) => item.count), 1)

    const renderAnalytics = () => (
        <View style={styles.analyticsContainer}>
            <Text style={styles.sectionTitle}>Dashboard Analytics</Text>
            <View style={styles.statsGrid}>
                <View style={[styles.statCard, { flex: 1 }]}>
                    <Text style={styles.statLabel}>Total Applications</Text>
                    <Text style={styles.statCount}>{concessions.length}</Text>
                </View>
                <View style={[styles.statCard, { flex: 1 }]}>
                    <Text style={styles.statLabel}>Approval Rate</Text>
                    <Text style={styles.statCount}>{concessions.length > 0 ? ((approvedCount / concessions.length) * 100).toFixed(1) : 0}%</Text>
                </View>
            </View>

            <Card style={styles.analyticsCard}>
                <Card.Content>
                    <Text style={styles.analyticsCardTitle}>Status Distribution</Text>
                    {statusChart.map((item) => (
                        <View key={item.label} style={styles.statusBarRow}>
                            <View style={styles.statusBarHeader}>
                                <Text style={styles.statusBarLabel}>{item.label}</Text>
                                <Text style={styles.statusBarValue}>{item.value}</Text>
                            </View>
                            <View style={styles.statusBarTrack}>
                                <View style={[styles.statusBarFill, { backgroundColor: item.color, width: `${(item.value / maxStatusValue) * 100}%` }]} />
                            </View>
                        </View>
                    ))}
                </Card.Content>
            </Card>

            <Card style={styles.analyticsCard}>
                <Card.Content>
                    <Text style={styles.analyticsCardTitle}>Monthly Requests (Last 6 Months)</Text>
                    <View style={styles.monthlyChartWrap}>
                        {monthlyTrend.map((item) => (
                            <View key={item.key} style={styles.monthBarCol}>
                                <Text style={styles.monthBarCount}>{item.count}</Text>
                                <View style={styles.monthBarTrack}>
                                    <View style={[styles.monthBarFill, { height: `${(item.count / maxMonthlyCount) * 100}%` }]} />
                                </View>
                                <Text style={styles.monthBarLabel}>{item.label}</Text>
                            </View>
                        ))}
                    </View>
                </Card.Content>
            </Card>
        </View>
    )

    // Events Logic & View
    const fetchEvents = async () => {
        const { data } = await supabase.from('events').select('*').order('created_at', { ascending: false })
        setEvents(data || [])
    }
    useEffect(() => { if (activeTab === 'events') fetchEvents() }, [activeTab])

    const pickEventImageFile = () => {
        if (Platform.OS !== 'web' || typeof document === 'undefined') {
            Alert.alert('Unsupported', 'File upload is available in admin web portal.')
            return
        }

        const input = document.createElement('input')
        input.type = 'file'
        input.accept = 'image/*'
        input.onchange = (e: any) => {
            const file = e?.target?.files?.[0]
            if (file) {
                setEventImageFile(file)
                setEventImageName(file.name || 'image')
            }
        }
        input.click()
    }

    const uploadEventImage = async (file: any) => {
        const extension = (file?.name?.split('.')?.pop() || 'jpg').toLowerCase()
        const safeName = String(file?.name || 'event').replace(/[^a-zA-Z0-9._-]/g, '_')
        const filePath = `events/${Date.now()}-${safeName}.${extension}`

        const { error: uploadError } = await supabase.storage
            .from('event-images')
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false,
                contentType: file?.type || 'image/jpeg',
            })

        if (uploadError) {
            throw new Error(uploadError.message || 'Image upload failed')
        }

        const { data } = supabase.storage.from('event-images').getPublicUrl(filePath)
        return data.publicUrl
    }

    const handleAddEvent = async () => {
        if (!eventTitle) { Alert.alert('Error', 'Title is required'); return }
        setIsSubmitting(true)
        try {
            let uploadedImageUrl = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80'
            if (eventImageFile) {
                try {
                    uploadedImageUrl = await uploadEventImage(eventImageFile)
                } catch (uploadError: any) {
                    console.error('Event image upload failed:', uploadError)
                    Alert.alert('Image Upload Failed', 'Event will be published without uploaded image. Please verify Supabase bucket "event-images" and storage policies.')
                }
            }

            const { error } = await supabase.from('events').insert({
                title: eventTitle,
                description: eventDesc,
                image_url: uploadedImageUrl,
                event_date: new Date().toISOString()
            })
            if (error) throw error
            setEventTitle(''); setEventDesc(''); setEventImageFile(null); setEventImageName(''); setShowEventForm(false); fetchEvents()
        } catch (e: any) { Alert.alert('Error', e.message) } finally { setIsSubmitting(false) }
    }

    const handleDeleteEvent = async (id: string) => {
        const runDelete = async () => {
            setIsSubmitting(true)
            try {
                const { error } = await supabase.from('events').delete().eq('id', id)
                if (error) throw error
                Alert.alert('Success', 'Event deleted successfully')
                fetchEvents()
            } catch (e: any) {
                console.error('Delete event failed:', e)
                Alert.alert('Delete failed', e?.message || 'Could not delete event')
            } finally {
                setIsSubmitting(false)
            }
        }

        if (Platform.OS === 'web') {
            const confirmed = window.confirm('Are you sure you want to delete this event?')
            if (!confirmed) return
            await runDelete()
            return
        }

        Alert.alert('Delete Event', 'Are you sure you want to delete this event?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => { runDelete() } }
        ])
    }

    const renderEvents = () => (
        <View style={styles.tabContainer}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Event Management</Text>
                <Button 
                    mode="contained" 
                    onPress={() => setShowEventForm(!showEventForm)} 
                    buttonColor={showEventForm ? colors.error : colors.primary}
                    icon={showEventForm ? "close" : "plus"}
                >
                    {showEventForm ? "Cancel" : "Add New Event"}
                </Button>
            </View>

            {showEventForm && (
                <Card style={styles.inlineFormCard}>
                    <Card.Content>
                        <TextInput label="Event Title" value={eventTitle} onChangeText={setEventTitle} mode="outlined" style={styles.modalInput} />
                        <TextInput label="Description" value={eventDesc} onChangeText={setEventDesc} mode="outlined" multiline numberOfLines={3} style={styles.modalInput} />
                        <TouchableOpacity onPress={pickEventImageFile} style={styles.filePickerBtn} activeOpacity={0.85}>
                            <MaterialCommunityIcons name="image-plus" size={18} color={colors.primary} />
                            <Text style={styles.filePickerText}>{eventImageName ? `Selected: ${eventImageName}` : 'Upload Event Image'}</Text>
                        </TouchableOpacity>
                        <Button mode="contained" onPress={handleAddEvent} loading={isSubmitting} disabled={isSubmitting} style={{ marginTop: 10 }}>
                            Publish Event
                        </Button>
                    </Card.Content>
                </Card>
            )}

            <View style={styles.listContainer}>
                {events.map((event) => (
                    <View key={event.id} style={styles.cardWrapper}>
                        <Card style={styles.applicationCard}>
                            <Card.Content>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <View style={{ flex: 1, paddingRight: 8 }}>
                                        <Text style={styles.studentName}>{event.title}</Text>
                                        <Text style={styles.appMetadata}>{new Date(event.created_at).toLocaleDateString()}</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => handleDeleteEvent(event.id)}>
                                        <MaterialCommunityIcons name="delete-outline" size={22} color={colors.error} />
                                    </TouchableOpacity>
                                </View>
                                <Paragraph numberOfLines={2} style={{ marginTop: 10 }}>{event.description}</Paragraph>
                            </Card.Content>
                        </Card>
                    </View>
                ))}
            </View>
        </View>
    )

    // Notices Logic & View
    const fetchNotices = async () => {
        const { data } = await supabase.from('notices').select('*').order('created_at', { ascending: false })
        setNotices(data || [])
    }
    useEffect(() => { if (activeTab === 'notices') fetchNotices() }, [activeTab])

    const handleAddNotice = async () => {
        if (!noticeTitle || !noticeContent) { Alert.alert('Error', 'Title and content are required'); return }
        setIsSubmitting(true)
        try {
            const { error } = await supabase.from('notices').insert({
                title: noticeTitle,
                content: noticeContent,
                priority: noticePriority
            })
            if (error) throw error
            setNoticeTitle(''); setNoticeContent(''); setShowNoticeForm(false); fetchNotices()
        } catch (e: any) { Alert.alert('Error', e.message) } finally { setIsSubmitting(false) }
    }

    const handleDeleteNotice = async (id: string) => {
        const runDelete = async () => {
            setIsSubmitting(true)
            try {
                const { error } = await supabase.from('notices').delete().eq('id', id)
                if (error) throw error
                Alert.alert('Success', 'Notice deleted successfully')
                fetchNotices()
            } catch (e: any) {
                console.error('Delete notice failed:', e)
                Alert.alert('Delete failed', e?.message || 'Could not delete notice')
            } finally {
                setIsSubmitting(false)
            }
        }

        if (Platform.OS === 'web') {
            const confirmed = window.confirm('Are you sure you want to delete this notice?')
            if (!confirmed) return
            await runDelete()
            return
        }

        Alert.alert('Delete Notice', 'Are you sure you want to delete this notice?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => { runDelete() } }
        ])
    }

    const renderNotices = () => (
        <View style={styles.tabContainer}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Notice Board</Text>
                <Button 
                    mode="contained" 
                    onPress={() => setShowNoticeForm(!showNoticeForm)} 
                    buttonColor={showNoticeForm ? colors.error : colors.primary}
                    icon={showNoticeForm ? "close" : "plus"}
                >
                    {showNoticeForm ? "Cancel" : "Post Notice"}
                </Button>
            </View>

            {showNoticeForm && (
                <Card style={styles.inlineFormCard}>
                    <Card.Content>
                        <TextInput label="Notice Title" value={noticeTitle} onChangeText={setNoticeTitle} mode="outlined" style={styles.modalInput} />
                        <TextInput label="Content" value={noticeContent} onChangeText={setNoticeContent} mode="outlined" multiline numberOfLines={3} style={styles.modalInput} />
                        <View style={{ flexDirection: 'row', gap: 10, marginVertical: 10 }}>
                            {['normal', 'high', 'urgent'].map(p => (
                                <TouchableOpacity key={p} onPress={() => setNoticePriority(p)} style={[styles.priorityTab, noticePriority === p && { backgroundColor: colors.primary }]}>
                                    <Text style={[styles.priorityTabText, noticePriority === p && { color: '#fff' }]}>{p.toUpperCase()}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <Button mode="contained" onPress={handleAddNotice} loading={isSubmitting} disabled={isSubmitting}>
                            Broadcast Notice
                        </Button>
                    </Card.Content>
                </Card>
            )}

            <View style={styles.listContainer}>
                {notices.map((notice) => (
                    <View key={notice.id} style={styles.cardWrapper}>
                        <Card style={styles.applicationCard}>
                            <Card.Content>
                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingRight: 8 }}>
                                        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: notice.priority === 'urgent' ? colors.error : notice.priority === 'high' ? colors.warning : colors.success, marginRight: 8 }} />
                                        <Text style={styles.studentName}>{notice.title}</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => handleDeleteNotice(notice.id)}>
                                        <MaterialCommunityIcons name="delete-outline" size={22} color={colors.error} />
                                    </TouchableOpacity>
                                </View>
                                <Text style={styles.appMetadata}>{new Date(notice.created_at).toLocaleDateString()}</Text>
                                <Paragraph numberOfLines={2} style={{ marginTop: 10 }}>{notice.content}</Paragraph>
                            </Card.Content>
                        </Card>
                    </View>
                ))}
            </View>
        </View>
    )

    const renderSettings = () => (
        <View style={styles.settingsContainer}>
            <Text style={styles.sectionTitle}>Admin Settings</Text>
            
            <Card style={styles.settingDetailCard}>
                <Card.Content>
                    <View style={styles.settingsRowNoMargin}>
                        <View style={styles.settingInfo}>
                            <MaterialCommunityIcons name="broadcast" size={24} color={colors.primary} />
                            <View style={{ marginLeft: 15 }}>
                                <Text style={styles.settingTitleLarge}>Concession Application Intake</Text>
                                <Text style={styles.settingSubtitle}>When disabled, students cannot submit new requests.</Text>
                            </View>
                        </View>
                        <Switch value={intakeOpen} onValueChange={toggleIntake} color={colors.primary} />
                    </View>
                </Card.Content>
            </Card>

            <Card style={[styles.settingDetailCard, { marginTop: 20 }]}>
                <Card.Content>
                    <TouchableOpacity style={styles.settingsRowNoMargin} onPress={() => signOut()}>
                        <View style={styles.settingInfo}>
                            <MaterialCommunityIcons name="logout" size={24} color={colors.error} />
                            <View style={{ marginLeft: 15 }}>
                                <Text style={styles.settingTitleLarge}>Terminate Session</Text>
                                <Text style={styles.settingSubtitle}>Sign out of your administrative account.</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                </Card.Content>
            </Card>
        </View>
    )

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            <View style={styles.mainWrapper}>
                {IS_LARGE_SCREEN && <Sidebar />}

                <View style={styles.mainContent}>
                    {IS_LARGE_SCREEN && <TopBar />}
                    
                    <ScrollView
                        style={styles.contentScroll}
                        contentContainerStyle={styles.scrollContent}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                    >
                        {!IS_LARGE_SCREEN && (
                            <View style={styles.mobileHeader}>
                                <View>
                                    <Text style={styles.greeting}>Admin</Text>
                                    <Text style={styles.userName}>{profile?.full_name}</Text>
                                </View>
                                <TouchableOpacity onPress={() => signOut()} style={styles.mobileLogout}>
                                    <MaterialCommunityIcons name="logout" size={20} color={colors.textPrimary} />
                                </TouchableOpacity>
                            </View>
                        )}

                        {activeTab === 'applications' && renderApplications()}
                        {activeTab === 'past_applications' && renderPastApplications()}
                        {activeTab === 'events' && renderEvents()}
                        {activeTab === 'notices' && renderNotices()}
                        {activeTab === 'analytics' && renderAnalytics()}
                        {activeTab === 'settings' && renderSettings()}
                    </ScrollView>
                </View>
            </View>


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
                                <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ fontSize: 12, fontWeight: '700', color: colors.textSecondary, marginBottom: 5 }}>Select Collection Time (Clock)</Text>
                                        <View style={{ flexDirection: 'row', gap: 8 }}>
                                            <TextInput
                                                label="HH"
                                                placeholder="10"
                                                value={timeslot.split(':')[0] || ''}
                                                onChangeText={(v) => {
                                                    const parts = timeslot.split(':');
                                                    setTimeslot(`${v}:${parts[1] || '00'}`);
                                                }}
                                                mode="outlined"
                                                style={{ flex: 1, backgroundColor: colors.surfaceLight }}
                                                keyboardType="numeric"
                                                maxLength={2}
                                            />
                                            <Text style={{ fontSize: 20, alignSelf: 'center' }}>:</Text>
                                            <TextInput
                                                label="MM"
                                                placeholder="00"
                                                value={(timeslot.split(':')[1] || '').split(' ')[0] || ''}
                                                onChangeText={(v) => {
                                                    const parts = timeslot.split(':');
                                                    const suffix = timeslot.includes('PM') ? ' PM' : ' AM';
                                                    setTimeslot(`${parts[0] || '10'}:${v}${suffix}`);
                                                }}
                                                mode="outlined"
                                                style={{ flex: 1, backgroundColor: colors.surfaceLight }}
                                                keyboardType="numeric"
                                                maxLength={2}
                                            />
                                            <TouchableOpacity 
                                                style={[styles.ampmBtn, { backgroundColor: timeslot.includes('PM') ? colors.primary : colors.surfaceLight }]}
                                                onPress={() => {
                                                    const isPM = timeslot.includes('PM');
                                                    const base = timeslot.split(' ')[0] || '10:00';
                                                    setTimeslot(`${base} ${isPM ? 'AM' : 'PM'}`);
                                                }}
                                            >
                                                <Text style={{ color: timeslot.includes('PM') ? '#fff' : colors.textPrimary, fontWeight: '800' }}>
                                                    {timeslot.includes('PM') ? 'PM' : 'AM'}
                                                </Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                    <TouchableOpacity 
                                        style={styles.wholeDayBtn}
                                        onPress={() => setTimeslot('10:00 AM - 4:00 PM (Whole Day)')}
                                    >
                                        <MaterialCommunityIcons name="clock-check" size={20} color={colors.primary} />
                                        <Text style={styles.wholeDayText}>Whole Day</Text>
                                    </TouchableOpacity>
                                </View>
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


