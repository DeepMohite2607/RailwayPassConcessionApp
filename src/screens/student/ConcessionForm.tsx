import React, { useState, useEffect } from 'react'
import {
    View, StyleSheet, ScrollView, Alert, StatusBar,
    TouchableOpacity, Dimensions, ToastAndroid, Platform, Modal, FlatList
} from 'react-native'
import { Text, TextInput, ActivityIndicator } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import DateTimePicker from '@react-native-community/datetimepicker'
import { supabase, isSupabaseConfigured } from '../../services/supabase'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, elevation } from '../../constants/theme'

const { width } = Dimensions.get('window')

const DESTINATION_STATIONS = ['Kurla', 'Sion', 'Chunabhatti']

interface OptionCardProps {
    icon: string; title: string; subtitle?: string
    selected: boolean; onPress: () => void; color?: string
}

function OptionCard({ icon, title, subtitle, selected, onPress, color = colors.accent }: OptionCardProps) {
    return (
        <TouchableOpacity
            onPress={onPress} activeOpacity={0.85}
            style={[styles.optionCard, selected && { borderColor: color, backgroundColor: color + '12' }]}
        >
            <View style={[styles.optionIconBg, { backgroundColor: selected ? color + '20' : colors.surfaceLight }]}>
                <MaterialCommunityIcons name={icon as any} size={18} color={selected ? color : colors.textMuted} />
            </View>
            <Text style={[styles.optionTitle, selected && { color, fontWeight: '700' }]}>{title}</Text>
            {subtitle && <Text style={styles.optionSubtitle}>{subtitle}</Text>}
            {selected && (
                <View style={[styles.checkBadge, { backgroundColor: color }]}>
                    <MaterialCommunityIcons name="check" size={9} color="#fff" />
                </View>
            )}
        </TouchableOpacity>
    )
}

function SectionHeader({ title, icon }: { title: string; icon: string }) {
    return (
        <View style={styles.sectionHeader}>
            <MaterialCommunityIcons name={icon as any} size={13} color={colors.accent} />
            <Text style={styles.sectionTitle}>{title}</Text>
        </View>
    )
}

function LiveDateTime() {
    const [now, setNow] = useState(new Date())
    useEffect(() => {
        const t = setInterval(() => setNow(new Date()), 1000)
        return () => clearInterval(t)
    }, [])
    const dateStr = now.toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })
    const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    return (
        <View style={styles.liveDateTimeBar}>
            <View style={styles.liveDot} />
            <MaterialCommunityIcons name="clock-outline" size={13} color={colors.accent} style={{ marginLeft: 8, marginRight: 4 }} />
            <Text style={styles.liveDateTimeText}>{dateStr}  •  {timeStr}</Text>
        </View>
    )
}

interface StationDropdownProps {
    value: string
    onSelect: (v: string) => void
    placeholder: string
    accentColor?: string
}

function StationDropdown({ value, onSelect, placeholder, accentColor = colors.success }: StationDropdownProps) {
    const [open, setOpen] = useState(false)
    return (
        <>
            <TouchableOpacity
                style={[styles.dropdownBtn, value && { borderColor: accentColor + '80' }]}
                onPress={() => setOpen(true)} activeOpacity={0.8}
            >
                <Text style={[styles.dropdownText, !value && { color: colors.textMuted }]}>
                    {value || placeholder}
                </Text>
                <MaterialCommunityIcons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={value ? accentColor : colors.textMuted} />
            </TouchableOpacity>
            <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
                <TouchableOpacity style={styles.modalOverlay} onPress={() => setOpen(false)} activeOpacity={1}>
                    <View style={styles.dropdownModal}>
                        <Text style={styles.dropdownModalTitle}>Select Destination</Text>
                        {DESTINATION_STATIONS.map(s => (
                            <TouchableOpacity
                                key={s}
                                style={[styles.dropdownItem, value === s && { backgroundColor: accentColor + '15' }]}
                                onPress={() => { onSelect(s); setOpen(false) }}
                            >
                                <MaterialCommunityIcons name="map-marker" size={16} color={value === s ? accentColor : colors.textMuted} />
                                <Text style={[styles.dropdownItemText, value === s && { color: accentColor, fontWeight: '700' }]}>{s}</Text>
                                {value === s && <MaterialCommunityIcons name="check-circle" size={16} color={accentColor} style={{ marginLeft: 'auto' }} />}
                            </TouchableOpacity>
                        ))}
                    </View>
                </TouchableOpacity>
            </Modal>
        </>
    )
}

interface DatePickerFieldProps {
    label: string
    value: Date | null
    onChange: (d: Date) => void
    accentColor?: string
}

function DatePickerField({ label, value, onChange, accentColor = colors.accent }: DatePickerFieldProps) {
    const [show, setShow] = useState(false)
    const displayStr = value
        ? value.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
        : ''

    return (
        <View style={{ flex: 1 }}>
            <TouchableOpacity
                style={[styles.datePickerBtn, value && { borderColor: accentColor + '80' }]}
                onPress={() => setShow(true)}
                activeOpacity={0.8}
            >
                <MaterialCommunityIcons
                    name="calendar"
                    size={16}
                    color={value ? accentColor : colors.textMuted}
                />
                <View style={{ marginLeft: 8, flex: 1 }}>
                    <Text style={styles.datePickerLabel}>{label}</Text>
                    <Text style={[styles.datePickerValue, !value && { color: colors.textMuted }]}>
                        {displayStr || 'Tap to select'}
                    </Text>
                </View>
            </TouchableOpacity>

            {show && (
                <DateTimePicker
                    value={value || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, date) => {
                        // ✅ FIX: false on Android (close after pick), true on iOS (spinner stays open)
                        setShow(Platform.OS !== 'android')
                        if (event.type === 'set' && date) {
                            onChange(date)
                        }
                    }}
                    minimumDate={new Date(2000, 0, 1)}
                    maximumDate={new Date()}
                />
            )}
        </View>
    )
}

export default function ConcessionForm() {
    const navigation = useNavigation()
    const { user, isGuest } = useAuthStore()
    const [loading, setLoading] = useState(false)

    const [fromStation, setFromStation] = useState('')
    const [toStation, setToStation]     = useState('')
    const [classType, setClassType]     = useState('second')
    const [duration, setDuration]       = useState('monthly')
    const [railwayLine, setRailwayLine] = useState('Western')
    const [lastPassId, setLastPassId]   = useState('')
    const [lastPassStart, setLastPassStart] = useState<Date | null>(null)
    const [lastPassEnd, setLastPassEnd]     = useState<Date | null>(null)

    async function handleSubmit() {
        if (!fromStation || !toStation) {
            Alert.alert('Missing Details', 'Please fill in both station fields to continue.')
            return
        }
        if (isGuest) {
            Alert.alert('Demo Mode', 'Application simulated!', [
                { text: 'OK', onPress: () => (navigation as any).navigate('StudentDashboard') }
            ])
            return
        }
        if (!isSupabaseConfigured) { Alert.alert('Setup Required', 'Configure Supabase in .env'); return }
        if (!user?.id) { Alert.alert('Error', 'Please log in again.'); return }

        setLoading(true)
        try {
            const { error } = await supabase.from('concessions').insert({
                student_id: user.id, from_station: fromStation, to_station: toStation,
                class_type: classType, duration, railway_line: railwayLine,
                last_pass_id: lastPassId,
                last_pass_start_date: lastPassStart ? lastPassStart.toISOString().split('T')[0] : null,
                last_pass_end_date: lastPassEnd ? lastPassEnd.toISOString().split('T')[0] : null,
                status: 'pending'
            })
            if (error) throw error
            if (Platform.OS === 'android') ToastAndroid.show('Application submitted!', ToastAndroid.LONG)
            ;(navigation as any).navigate('StudentDashboard')
        } catch (error: any) {
            Alert.alert('Submission Failed', error.message)
        } finally { setLoading(false) }
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />

            {/* Compact Header */}
            <LinearGradient
                colors={[colors.primaryDark, colors.primary, colors.primaryLight]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={styles.headerRow}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <MaterialCommunityIcons name="arrow-left" size={20} color="#fff" />
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <View style={styles.headerIconWrap}>
                            <MaterialCommunityIcons name="ticket-confirmation-outline" size={18} color="#fff" />
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>New Application</Text>
                            <Text style={styles.headerSubtitle}>Railway concession pass</Text>
                        </View>
                    </View>
                    <View style={{ width: 40 }} />
                </View>
            </LinearGradient>

            {/* Live Date-Time Bar */}
            <LiveDateTime />

            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Route */}
                <SectionHeader title="Route Details" icon="map-marker-path" />
                <View style={styles.card}>
                    <View style={styles.stationRow}>
                        <View style={styles.stationIconCol}>
                            <View style={[styles.stationDot, { backgroundColor: colors.accent }]} />
                            <View style={styles.stationLine} />
                            <View style={[styles.stationDot, { backgroundColor: colors.success }]} />
                        </View>
                        <View style={styles.stationInputCol}>
                            <TextInput
                                label="Departure Station"
                                value={fromStation}
                                onChangeText={setFromStation}
                                style={styles.stationInput}
                                mode="flat"
                                underlineColor="transparent"
                                activeUnderlineColor={colors.accent}
                                textColor={colors.textPrimary}
                                theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                            />
                            <View style={styles.stationDivider} />
                            <View style={styles.destinationRow}>
                                <Text style={styles.destinationLabel}>Destination Station</Text>
                                <StationDropdown
                                    value={toStation}
                                    onSelect={setToStation}
                                    placeholder="Select station"
                                    accentColor={colors.success}
                                />
                            </View>
                        </View>
                    </View>
                </View>

                {/* Railway Line */}
                <SectionHeader title="Railway Line" icon="train-variant" />
                <View style={styles.optionsGrid3}>
                    <OptionCard icon="train" title="Western"  subtitle="WR"  selected={railwayLine === 'Western'}  onPress={() => setRailwayLine('Western')}  color="#3D5AF1" />
                    <OptionCard icon="train" title="Central"  subtitle="CR"  selected={railwayLine === 'Central'}  onPress={() => setRailwayLine('Central')}  color="#E94560" />
                    <OptionCard icon="train" title="Harbour"  subtitle="HR"  selected={railwayLine === 'Harbour'}  onPress={() => setRailwayLine('Harbour')}  color="#11998e" />
                </View>

                {/* Class */}
                <SectionHeader title="Travel Class" icon="seat-passenger" />
                <View style={styles.optionsGrid2}>
                    <OptionCard icon="star-outline"          title="First Class"  subtitle="Premium comfort" selected={classType === 'first'}  onPress={() => setClassType('first')}  color="#E8920A" />
                    <OptionCard icon="account-group-outline" title="Second Class" subtitle="Standard fare"   selected={classType === 'second'} onPress={() => setClassType('second')} color={colors.accent} />
                </View>

                {/* Duration */}
                <SectionHeader title="Pass Duration" icon="calendar-clock" />
                <View style={styles.optionsGrid2}>
                    <OptionCard icon="calendar-month-outline" title="Monthly"   subtitle="30 days" selected={duration === 'monthly'}   onPress={() => setDuration('monthly')}   color={colors.success} />
                    <OptionCard icon="calendar-range-outline" title="Quarterly" subtitle="90 days" selected={duration === 'quarterly'} onPress={() => setDuration('quarterly')} color="#9C27B0" />
                </View>

                {/* Previous Pass */}
                <SectionHeader title="Previous Pass Details" icon="history" />
                <View style={styles.card}>
                    <Text style={styles.cardHint}>Leave empty if this is your first application</Text>
                    <TextInput
                        label="Previous Pass ID"
                        value={lastPassId}
                        onChangeText={setLastPassId}
                        style={styles.input}
                        mode="outlined"
                        outlineColor={colors.border}
                        activeOutlineColor={colors.accent}
                        textColor={colors.textPrimary}
                        theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                    />
                    <View style={styles.rowInputs}>
                        <DatePickerField
                            label="Start Date"
                            value={lastPassStart}
                            onChange={setLastPassStart}
                            accentColor={colors.accent}
                        />
                        <View style={{ width: 10 }} />
                        <DatePickerField
                            label="End Date"
                            value={lastPassEnd}
                            onChange={setLastPassEnd}
                            accentColor="#9C27B0"
                        />
                    </View>
                </View>

                {/* Summary */}
                {(fromStation && toStation) && (
                    <View style={styles.summaryStrip}>
                        <MaterialCommunityIcons name="information-outline" size={14} color={colors.accent} />
                        <Text style={styles.summaryText} numberOfLines={1}>
                            {fromStation} → {toStation}  •  {railwayLine}  •  {classType === 'first' ? '1st' : '2nd'} Class  •  {duration}
                        </Text>
                    </View>
                )}

                {/* Submit */}
                <TouchableOpacity onPress={handleSubmit} disabled={loading} activeOpacity={0.88} style={styles.submitWrap}>
                    <LinearGradient
                        colors={loading ? [colors.border, colors.surfaceLight] : [colors.accent, colors.accentLight]}
                        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        style={styles.submitBtn}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <>
                                <MaterialCommunityIcons name="send-outline" size={18} color="#fff" />
                                <Text style={styles.submitText}>Submit Application</Text>
                            </>
                        )}
                    </LinearGradient>
                </TouchableOpacity>

                <Text style={styles.disclaimer}>Your application will be reviewed within 2–3 working days.</Text>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    /* ── Compact Header ── */
    header: {
        paddingTop: 48,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.md,
    },
    headerRow: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    },
    backBtn: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.18)',
        justifyContent: 'center', alignItems: 'center',
    },
    headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    headerIconWrap: {
        width: 36, height: 36, borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.18)',
        justifyContent: 'center', alignItems: 'center',
    },
    headerTitle: { fontSize: 16, fontWeight: '800', color: '#fff' },
    headerSubtitle: { fontSize: 11, color: 'rgba(255,255,255,0.65)' },

    /* ── Live DateTime Bar ── */
    liveDateTimeBar: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.surface,
        paddingVertical: 8, paddingHorizontal: spacing.lg,
        borderBottomWidth: 1, borderBottomColor: colors.borderLight,
    },
    liveDot: {
        width: 7, height: 7, borderRadius: 4,
        backgroundColor: '#22c55e',
    },
    liveDateTimeText: {
        fontSize: 11, color: colors.textMuted, fontWeight: '500',
    },

    scroll: { flex: 1 },
    scrollContent: { padding: spacing.lg, paddingBottom: 60 },

    sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, marginTop: 18 },
    sectionTitle: { fontSize: 11, fontWeight: '700', color: colors.textMuted, marginLeft: 5, textTransform: 'uppercase', letterSpacing: 0.9 },

    card: {
        backgroundColor: colors.surface, borderRadius: 14, padding: 14,
        borderWidth: 1, borderColor: colors.border, ...elevation.sm,
    },
    cardHint: { fontSize: 11, color: colors.textMuted, marginBottom: 10, fontStyle: 'italic' },
    input: { backgroundColor: colors.surface, marginBottom: 10 },
    rowInputs: { flexDirection: 'row', marginTop: 4 },

    stationRow: { flexDirection: 'row', alignItems: 'stretch' },
    stationIconCol: { width: 22, alignItems: 'center', paddingTop: 18, paddingBottom: 18, marginRight: 10 },
    stationDot: { width: 9, height: 9, borderRadius: 5 },
    stationLine: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 4 },
    stationInputCol: { flex: 1 },
    stationInput: { backgroundColor: 'transparent', height: 52 },
    stationDivider: { height: 1, backgroundColor: colors.borderLight, marginVertical: 2 },

    destinationRow: { paddingTop: 6, paddingBottom: 4 },
    destinationLabel: { fontSize: 11, color: colors.textMuted, marginBottom: 6, marginLeft: 2 },

    /* Dropdown */
    dropdownBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        borderWidth: 1.5, borderColor: colors.border, borderRadius: 10,
        paddingHorizontal: 12, paddingVertical: 10,
        backgroundColor: colors.surface,
    },
    dropdownText: { fontSize: 14, color: colors.textPrimary, fontWeight: '500' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center' },
    dropdownModal: {
        width: width * 0.78, backgroundColor: colors.surface,
        borderRadius: 18, padding: 16, ...elevation.md,
    },
    dropdownModalTitle: { fontSize: 13, fontWeight: '800', color: colors.textPrimary, marginBottom: 12, textAlign: 'center' },
    dropdownItem: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        paddingVertical: 12, paddingHorizontal: 10, borderRadius: 10, marginBottom: 4,
    },
    dropdownItemText: { fontSize: 14, color: colors.textSecondary },

    /* Date Picker */
    datePickerBtn: {
        flexDirection: 'row', alignItems: 'center',
        borderWidth: 1.5, borderColor: colors.border, borderRadius: 10,
        paddingHorizontal: 10, paddingVertical: 10,
        backgroundColor: colors.surface, flex: 1,
    },
    datePickerLabel: { fontSize: 10, color: colors.textMuted, fontWeight: '600' },
    datePickerValue: { fontSize: 12, color: colors.textPrimary, fontWeight: '600', marginTop: 1 },

    optionsGrid3: { flexDirection: 'row', gap: 8 },
    optionsGrid2: { flexDirection: 'row', gap: 8 },
    optionCard: {
        flex: 1, backgroundColor: colors.surface, borderRadius: 12, padding: 12,
        alignItems: 'center', borderWidth: 2, borderColor: colors.border,
        minHeight: 88, justifyContent: 'center', ...elevation.sm,
    },
    optionIconBg: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginBottom: 6 },
    optionTitle: { fontSize: 11, fontWeight: '600', color: colors.textSecondary, textAlign: 'center' },
    optionSubtitle: { fontSize: 10, color: colors.textMuted, marginTop: 2, textAlign: 'center' },
    checkBadge: {
        position: 'absolute', top: 6, right: 6,
        width: 16, height: 16, borderRadius: 8,
        justifyContent: 'center', alignItems: 'center',
    },

    summaryStrip: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.accentPale, borderRadius: 10, padding: 10,
        marginTop: 16, borderWidth: 1, borderColor: colors.accent + '30',
    },
    summaryText: { fontSize: 11, color: colors.accent, marginLeft: 7, flex: 1, fontWeight: '600' },

    submitWrap: { marginTop: 20, borderRadius: 14, overflow: 'hidden', ...elevation.md },
    submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16 },
    submitText: { fontSize: 15, fontWeight: '800', color: '#fff', marginLeft: 9 },
    disclaimer: { textAlign: 'center', fontSize: 11, color: colors.textMuted, marginTop: 12 },
})

