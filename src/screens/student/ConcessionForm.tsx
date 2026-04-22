import React, { useState, useEffect, useRef } from 'react'
import { View, StyleSheet, ScrollView, Alert, StatusBar, TouchableOpacity, Dimensions, ToastAndroid, Platform, Animated, Easing, Modal, KeyboardAvoidingView } from 'react-native'
import { Text, TextInput, Title, Paragraph, ActivityIndicator } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase, isSupabaseConfigured } from '../../services/supabase'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'

const { width } = Dimensions.get('window')

interface OptionCardProps {
    icon: string
    title: string
    subtitle?: string
    selected: boolean
    onPress: () => void
}

function OptionCard({ icon, title, subtitle, selected, onPress }: OptionCardProps) {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.8}
            style={[styles.optionCard, selected && styles.optionCardSelected]}
        >
            {selected && (
                <LinearGradient
                    colors={[colors.accent + '08', colors.accent + '03']}
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                />
            )}
            <View style={[styles.optionIconWrap, selected && { backgroundColor: colors.accent + '15' }]}>
                <MaterialCommunityIcons
                    name={icon as any}
                    size={22}
                    color={selected ? colors.accent : colors.textMuted}
                />
            </View>
            <Text style={[styles.optionTitle, selected && styles.optionTitleSelected]}>{title}</Text>
            {subtitle && <Text style={styles.optionSubtitle}>{subtitle}</Text>}
            {selected && (
                <View style={styles.checkIcon}>
                    <MaterialCommunityIcons name="check" size={12} color="#fff" />
                </View>
            )}
        </TouchableOpacity>
    )
}

function StationChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
            <View style={[styles.stationChip, selected && styles.stationChipSelected]}>
                {selected && (
                    <View style={styles.chipDot} />
                )}
                <Text style={[styles.stationChipText, selected && styles.stationChipTextSelected]}>
                    {label}
                </Text>
            </View>
        </TouchableOpacity>
    )
}

export default function ConcessionForm() {
    const navigation = useNavigation()
    const { user, isGuest, profile } = useAuthStore()
    const [loading, setLoading] = useState(false)
    const [isChecking, setIsChecking] = useState(true)
    const [cooldownEndTime, setCooldownEndTime] = useState<number | null>(null)
    const [cooldownDisplay, setCooldownDisplay] = useState('')
    const [intakeClosed, setIntakeClosed] = useState(false)

    const [fromStation, setFromStation] = useState(profile?.nearest_station || '')
    const [toStation, setToStation] = useState('Sion')
    const [classType, setClassType] = useState('second')
    const [duration, setDuration] = useState('monthly')
    const [railwayLine, setRailwayLine] = useState('Western')
    const [lastPassId, setLastPassId] = useState('')
    const [lastPassStart, setLastPassStart] = useState('')
    const [lastPassEnd, setLastPassEnd] = useState('')

    // Validation errors
    const [errors, setErrors] = useState<Record<string, string>>({})

    // Date input modal state (for mobile)
    const [dateModalVisible, setDateModalVisible] = useState(false)
    const [dateModalType, setDateModalType] = useState<'start' | 'end'>('start')
    const [dateModalValue, setDateModalValue] = useState('')

    // Alphanumeric filter for Last Pass ID
    const handleLastPassIdChange = (text: string) => {
        const filtered = text.replace(/[^a-zA-Z0-9]/g, '')
        setLastPassId(filtered)
        if (errors.lastPassId && filtered) {
            setErrors(prev => ({ ...prev, lastPassId: '' }))
        }
    }

    // Auto-format Date: Only allow numbers and auto-insert slashes for DD/MM/YYYY
    const handleDateChange = (text: string) => {
        // Remove everything except numbers
        let clean = text.replace(/[^\d]/g, '')
        
        // Auto-insert slashes
        let formatted = clean
        if (clean.length > 2) {
            formatted = clean.slice(0, 2) + '/' + clean.slice(2)
        }
        if (clean.length > 4) {
            formatted = formatted.slice(0, 5) + '/' + clean.slice(4, 8)
        }
        
        // Limit to 10 chars (DD/MM/YYYY)
        if (formatted.length <= 10) {
            setDateModalValue(formatted)
        }
    }


    // Date formatting helpers
    const formatDateDisplay = (dateStr: string) => {
        if (!dateStr) return ''
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return dateStr
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
            const [year, month, day] = dateStr.split('-')
            return `${day}/${month}/${year}`
        }
        return dateStr
    }

    const parseDDMMYYYY = (dateStr: string) => {
        const match = dateStr.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
        if (!match) return null
        const day = Number(match[1])
        const month = Number(match[2])
        const year = Number(match[3])
        const parsed = new Date(year, month - 1, day)
        if (
            parsed.getFullYear() !== year ||
            parsed.getMonth() !== month - 1 ||
            parsed.getDate() !== day
        ) {
            return null
        }
        return parsed
    }

    const handleDateInput = (type: 'start' | 'end') => {
        if (Platform.OS === 'web') {
            // For web, use the native HTML date picker
            const currentVal = type === 'start' ? lastPassStart : lastPassEnd
            const input = document.createElement('input')
            input.type = 'date'
            input.value = currentVal
            input.style.position = 'fixed'
            input.style.top = '-100px'
            input.style.left = '-100px'
            document.body.appendChild(input)
            input.addEventListener('change', (e: any) => {
                const val = e.target.value
                if (val) {
                    const [year, month, day] = val.split('-')
                    const formatted = `${day}/${month}/${year}`
                    if (type === 'start') {
                        setLastPassStart(formatted)
                        setErrors(prev => ({ ...prev, lastPassStart: '' }))
                    } else {
                        setLastPassEnd(formatted)
                        setErrors(prev => ({ ...prev, lastPassEnd: '' }))
                    }
                }
                document.body.removeChild(input)
            })
            input.addEventListener('blur', () => {
                setTimeout(() => {
                    if (document.body.contains(input)) document.body.removeChild(input)
                }, 200)
            })
            if (typeof input.showPicker === 'function') {
                input.showPicker()
            } else {
                input.click()
            }
        } else {
            // For mobile (iOS + Android), show a custom date input modal
            setDateModalType(type)
            setDateModalValue(type === 'start' ? lastPassStart : lastPassEnd)
            setDateModalVisible(true)
        }
    }

    const handleDateModalConfirm = () => {
        const text = dateModalValue.trim()
        if (!text) {
            setDateModalVisible(false)
            return
        }
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(text)) {
            // Validate it's a real date
            const d = parseDDMMYYYY(text)
            if (!d) {
                Alert.alert('Invalid Date', 'Please enter a valid date in DD/MM/YYYY format')
                return
            }
            if (dateModalType === 'start') {
                setLastPassStart(text)
                setErrors(prev => ({ ...prev, lastPassStart: '' }))
            } else {
                setLastPassEnd(text)
                setErrors(prev => ({ ...prev, lastPassEnd: '' }))
            }
            setDateModalVisible(false)
        } else {
            Alert.alert('Invalid Format', 'Please enter date in DD/MM/YYYY format\n\nExample: 15/01/2025')
        }
    }

    // Animations
    const headerFade = useRef(new Animated.Value(0)).current
    const headerSlide = useRef(new Animated.Value(-30)).current
    const formFade = useRef(new Animated.Value(0)).current
    const formSlide = useRef(new Animated.Value(40)).current

    useEffect(() => {
        Animated.stagger(200, [
            Animated.parallel([
                Animated.timing(headerFade, { toValue: 1, duration: 600, useNativeDriver: true }),
                Animated.spring(headerSlide, { toValue: 0, friction: 8, useNativeDriver: true }),
            ]),
            Animated.parallel([
                Animated.timing(formFade, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.spring(formSlide, { toValue: 0, friction: 7, useNativeDriver: true }),
            ]),
        ]).start()
    }, [])

    // Auto-fill fromStation from profile's nearest_station
    useEffect(() => {
        if (profile?.nearest_station && !fromStation) {
            setFromStation(profile.nearest_station)
        }
    }, [profile?.nearest_station])

    // Cooldown timer
    useEffect(() => {
        if (cooldownEndTime === null) return
        const interval = setInterval(() => {
            const remaining = cooldownEndTime - Date.now()
            if (remaining <= 0) {
                setCooldownEndTime(null)
                setCooldownDisplay('')
                clearInterval(interval)
            } else {
                const mins = Math.floor(remaining / 60000)
                const secs = Math.floor((remaining % 60000) / 1000)
                setCooldownDisplay(`${mins}:${secs.toString().padStart(2, '0')}`)
            }
        }, 1000)
        return () => clearInterval(interval)
    }, [cooldownEndTime])

    useFocusEffect(
        React.useCallback(() => {
            setIsChecking(true)
            checkCooldown()
        }, [user?.id, isGuest])
    )

    async function checkCooldown() {
        if (!user?.id || isGuest) {
            setIsChecking(false)
            return
        }
        try {
            // First check if intake is open
            const { data: settings } = await supabase
                .from('app_settings')
                .select('value')
                .eq('id', 'concession_intake_open')
                .single()

            if (settings && settings.value === false) {
                setIntakeClosed(true)
                setIsChecking(false)
                return
            } else {
                setIntakeClosed(false)
            }

            const { data: recentConcessions, error: fetchError } = await supabase
                .from('concessions')
                .select('id, remarks, created_at, status')
                .eq('student_id', user.id)
                .order('created_at', { ascending: false })
                .limit(50)

            if (!fetchError && recentConcessions && recentConcessions.length > 0) {
                const COOLDOWN_MS = 10 * 60 * 1000
                const cutoffTime = Date.now() - COOLDOWN_MS

                for (const app of recentConcessions) {
                    const remarks = app.remarks || ''
                    if (remarks.includes('Collected at:')) {
                        const match = remarks.match(/Collected at:\s*([^|]+)/)
                        if (match) {
                            const collectedTime = new Date(match[1].trim()).getTime()
                            if (!isNaN(collectedTime) && collectedTime > cutoffTime) {
                                const endTime = collectedTime + COOLDOWN_MS
                                setCooldownEndTime(endTime)
                                const remaining = endTime - Date.now()
                                const mins = Math.floor(remaining / 60000)
                                const secs = Math.floor((remaining % 60000) / 1000)
                                setCooldownDisplay(`${mins}:${secs.toString().padStart(2, '0')}`)
                                setIsChecking(false)
                                return
                            }
                        }
                    }
                }
            }
        } catch (e) {
            console.error('[Cooldown] Error:', e)
        }
        setCooldownEndTime(null)
        setCooldownDisplay('')
        setIsChecking(false)
    }

    const formatDateForDB = (dateString: string) => {
        if (!dateString) return null
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
            const [day, month, year] = dateString.split('/')
            return `${year}-${month}-${day}`
        }
        if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString
        const parts = dateString.split(/[\/\-]/)
        if (parts.length === 3 && parts[2].length === 4) {
            return `${parts[2]}-${parts[1]}-${parts[0]}`
        }
        return dateString
    }

    function validateForm(): boolean {
        const newErrors: Record<string, string> = {}

        if (!fromStation.trim()) newErrors.fromStation = 'From Station is required'
        if (!toStation.trim()) newErrors.toStation = 'To Station is required'
        if (!lastPassId.trim()) {
            newErrors.lastPassId = 'Last Pass ID is required'
        } else if (!/^[a-zA-Z0-9]+$/.test(lastPassId)) {
            newErrors.lastPassId = 'Only letters and numbers allowed'
        }
        if (!lastPassStart) {
            newErrors.lastPassStart = 'Start date is required'
        } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(lastPassStart) || !parseDDMMYYYY(lastPassStart)) {
            newErrors.lastPassStart = 'Use DD/MM/YYYY format'
        }
        if (!lastPassEnd) {
            newErrors.lastPassEnd = 'End date is required'
        } else if (!/^\d{2}\/\d{2}\/\d{4}$/.test(lastPassEnd) || !parseDDMMYYYY(lastPassEnd)) {
            newErrors.lastPassEnd = 'Use DD/MM/YYYY format'
        }
        const startDate = parseDDMMYYYY(lastPassStart)
        const endDate = parseDDMMYYYY(lastPassEnd)
        if (startDate && endDate && startDate.getTime() > endDate.getTime()) {
            newErrors.lastPassEnd = 'End date must be after start date'
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    async function handleSubmit() {
        if (cooldownEndTime !== null && cooldownEndTime > Date.now()) {
            Alert.alert('Cooldown Active', `Please wait ${cooldownDisplay} before submitting.`)
            return
        }
        if (!validateForm()) {
            Alert.alert('Missing Information', 'Please fill in all required fields correctly')
            return
        }
        if (isGuest) {
            Alert.alert('Demo Mode', 'Application simulated! In real mode, this would be saved.', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ])
            return
        }
        if (!isSupabaseConfigured) {
            Alert.alert('Setup Required', 'Please configure Supabase credentials in your .env file')
            return
        }
        if (!user?.id) {
            Alert.alert('Error', 'Please log in again.')
            return
        }

        setLoading(true)
        try {
            // Double-check cooldown on submit
            const { data: recentConcessions, error: fetchError } = await supabase
                .from('concessions')
                .select('remarks, created_at')
                .eq('student_id', user.id)
                .order('created_at', { ascending: false })
                .limit(50)

            if (!fetchError && recentConcessions && recentConcessions.length > 0) {
                const COOLDOWN_MS = 10 * 60 * 1000
                const cutoffTime = Date.now() - COOLDOWN_MS
                for (const app of recentConcessions) {
                    const remarks = app.remarks || ''
                    if (remarks.includes('Collected at:')) {
                        const match = remarks.match(/Collected at:\s*([^|]+)/)
                        if (match) {
                            const collectedTime = new Date(match[1].trim()).getTime()
                            if (!isNaN(collectedTime) && collectedTime > cutoffTime) {
                                const endTime = collectedTime + COOLDOWN_MS
                                const remaining = endTime - Date.now()
                                const mins = Math.floor(remaining / 60000)
                                const secs = Math.floor((remaining % 60000) / 1000)
                                Alert.alert('Cooldown Active', `Please wait ${mins}:${secs.toString().padStart(2, '0')} before submitting.`)
                                setCooldownEndTime(endTime)
                                setLoading(false)
                                return
                            }
                        }
                    }
                }
            }

            const { data, error } = await supabase
                .from('concessions')
                .insert({
                    student_id: user.id,
                    from_station: fromStation,
                    to_station: toStation,
                    class_type: classType,
                    duration: duration,
                    railway_line: railwayLine,
                    last_pass_id: lastPassId,
                    last_pass_start_date: formatDateForDB(lastPassStart),
                    last_pass_end_date: formatDateForDB(lastPassEnd),
                    status: 'pending'
                })
                .select()

            if (error) throw error

            if (Platform.OS === 'android') {
                ToastAndroid.show('Application submitted successfully', ToastAndroid.LONG)
            }
            ; (navigation as any).navigate('StudentApp', { screen: 'Dashboard', params: { submitted: true } })
        } catch (error: any) {
            Alert.alert('Submission Failed', error.message || 'An unknown error occurred')
        } finally {
            setLoading(false)
        }
    }

    if (isChecking) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <StatusBar barStyle="light-content" />
                <View style={styles.loadingIcon}>
                    <ActivityIndicator size="large" color={colors.accent} />
                </View>
                <Text style={{ marginTop: spacing.lg, color: colors.textSecondary, fontSize: 15, fontWeight: '600' }}>
                    Checking eligibility...
                </Text>
            </View>
        )
    }

    if (intakeClosed) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="light-content" />
                <View style={styles.headerWrap}>
                    <LinearGradient
                        colors={[colors.primary, colors.primaryDark, '#3D40B8']}
                        style={styles.header}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                    >
                        <View style={styles.headerRow}>
                            <TouchableOpacity onPress={() => navigation.goBack()}>
                                <View style={styles.backCircle}>
                                    <MaterialCommunityIcons name="arrow-left" size={20} color="#FFFFFF" />
                                </View>
                            </TouchableOpacity>
                            <View style={styles.headerCenter}>
                                <Text style={styles.headerTitle}>Intake Paused</Text>
                            </View>
                            <View style={{ width: 40 }} />
                        </View>
                    </LinearGradient>
                </View>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl }}>
                    <MaterialCommunityIcons name="clock-alert-outline" size={72} color={colors.warning} style={{ marginBottom: spacing.md }} />
                    <Title style={{ textAlign: 'center', color: colors.textPrimary, marginBottom: spacing.sm, fontSize: 22 }}>
                        Applications Closed
                    </Title>
                    <Paragraph style={{ textAlign: 'center', color: colors.textSecondary, lineHeight: 22, maxWidth: 300 }}>
                        The admin has currently paused accepting new concession applications. Please try again later.
                    </Paragraph>
                    <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.85} style={[styles.cooldownBackBtn, { marginTop: spacing.xl }]}>
                        <LinearGradient
                            colors={[colors.accent, colors.primaryDark]}
                            style={styles.cooldownBackBtnGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Go Back</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }

    if (cooldownEndTime !== null && cooldownEndTime > Date.now()) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="light-content" />
                <View style={styles.headerWrap}>
                    <LinearGradient
                        colors={[colors.primary, colors.primaryDark, '#3D40B8']}
                        style={styles.header}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 0.5, y: 1 }}
                    >
                        <View style={styles.headerDecor1} />
                        <View style={styles.headerDecor2} />
                        <View style={styles.headerRow}>
                            <TouchableOpacity onPress={() => navigation.goBack()}>
                                <View style={styles.backCircle}>
                                    <MaterialCommunityIcons name="arrow-left" size={20} color="#FFFFFF" />
                                </View>
                            </TouchableOpacity>
                            <View style={styles.headerCenter}>
                                <Text style={styles.headerTitle}>Cooldown Active</Text>
                            </View>
                            <View style={{ width: 40 }} />
                        </View>
                    </LinearGradient>
                </View>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: spacing.xl }}>
                    <View style={styles.cooldownIconWrap}>
                        <MaterialCommunityIcons name="timer-sand" size={56} color={colors.accent} />
                    </View>
                    <Title style={{ textAlign: 'center', color: colors.textPrimary, marginBottom: spacing.sm, fontSize: 22 }}>
                        Please Wait
                    </Title>
                    <View style={styles.cooldownTimerBox}>
                        <Text style={styles.cooldownTimerText}>{cooldownDisplay}</Text>
                        <Text style={styles.cooldownTimerLabel}>minutes remaining</Text>
                    </View>
                    <Paragraph style={{ textAlign: 'center', marginBottom: spacing.xl, color: colors.textSecondary, lineHeight: 22, maxWidth: 300 }}>
                        You recently collected a pass. Please wait for the countdown to finish before submitting a new concession request.
                    </Paragraph>
                    <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.85} style={styles.cooldownBackBtn}>
                        <LinearGradient
                            colors={[colors.accent, colors.primaryDark]}
                            style={styles.cooldownBackBtnGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Go Back</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Decorative Background Blobs */}
            <View style={styles.backgroundBlob1} />
            <View style={styles.backgroundBlob2} />

            {/* Header */}
            <View style={styles.headerWrap}>
                <LinearGradient
                    colors={gradients.header as [string, string, ...string[]]}
                    style={styles.header}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.5, y: 1 }}
                >
                    <View style={styles.headerDecor1} />
                    <View style={styles.headerDecor2} />


                    <Animated.View style={{ opacity: headerFade, transform: [{ translateY: headerSlide }] }}>
                        <View style={styles.headerRow}>
                            <TouchableOpacity onPress={() => navigation.goBack()}>
                                <View style={styles.backCircle}>
                                    <MaterialCommunityIcons name="arrow-left" size={20} color="#FFFFFF" />
                                </View>
                            </TouchableOpacity>
                            <View style={styles.headerCenter}>
                                <Text style={styles.headerTitle}>New Application</Text>
                                <Text style={styles.headerSubtitle}>Railway concession pass</Text>
                            </View>
                            <View style={styles.headerIconWrap}>
                                <MaterialCommunityIcons name="ticket-confirmation" size={24} color="rgba(255,255,255,0.6)" />
                            </View>
                        </View>

                        {/* Step indicator */}
                        <View style={styles.stepRow}>
                            <View style={styles.stepDot} />
                            <View style={styles.stepLine} />
                            <View style={styles.stepDot} />
                            <View style={styles.stepLine} />
                            <View style={styles.stepDot} />
                            <View style={styles.stepLine} />
                            <View style={[styles.stepDot, { backgroundColor: 'rgba(255,255,255,0.3)' }]} />
                        </View>
                    </Animated.View>
                </LinearGradient>
            </View>

            <Animated.View style={{ flex: 1, opacity: formFade, transform: [{ translateY: formSlide }] }}>
                <ScrollView
                    style={styles.content}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Route Section */}
                    <View style={styles.sectionHeaderRow}>
                        <View style={[styles.sectionIcon, { backgroundColor: colors.accent + '12' }]}>
                            <MaterialCommunityIcons name="map-marker-path" size={18} color={colors.accent} />
                        </View>
                        <Text style={styles.sectionTitle}>Route Details</Text>
                    </View>
                    <View style={styles.formCard}>
                        <View style={styles.inputContainer}>
                            <View style={[styles.inputIcon, { backgroundColor: colors.accent + '10' }]}>
                                <MaterialCommunityIcons name="map-marker" size={18} color={colors.accent} />
                            </View>
                            <View style={{ flex: 1, paddingVertical: spacing.sm }}>
                                <Text style={styles.inputLabel}>From Station (Your Nearest Station)</Text>
                                <View style={[styles.fixedStationChip]}>
                                    <MaterialCommunityIcons name="train" size={16} color={colors.accent} />
                                    <Text style={styles.fixedStationText}>
                                        {fromStation || 'Not set — update in Profile'}
                                    </Text>
                                    <View style={styles.fixedStationLock}>
                                        <MaterialCommunityIcons name="lock" size={12} color={colors.textMuted} />
                                    </View>
                                </View>
                                {!fromStation && (
                                    <Text style={{ fontSize: 11, color: colors.error, marginTop: 4 }}>
                                        Please update your nearest station in Edit Profile
                                    </Text>
                                )}
                            </View>
                        </View>

                        <View style={styles.routeConnector}>
                            <View style={styles.routeDotSmall} />
                            <View style={styles.routeLineVert} />
                            <View style={styles.routeDotSmall} />
                        </View>

                        <View style={styles.inputContainer}>
                            <View style={[styles.inputIcon, { backgroundColor: colors.success + '10' }]}>
                                <MaterialCommunityIcons name="map-marker-check" size={18} color={colors.success} />
                            </View>
                            <View style={{ flex: 1, paddingVertical: spacing.sm }}>
                                <Text style={styles.inputLabel}>To Station</Text>
                                <View style={styles.stationChipsRow}>
                                    {['Sion', 'Kurla', 'Chunabhatti'].map((station) => (
                                        <StationChip
                                            key={station}
                                            label={station}
                                            selected={toStation === station}
                                            onPress={() => setToStation(station)}
                                        />
                                    ))}
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Railway Line */}
                    <View style={styles.sectionHeaderRow}>
                        <View style={[styles.sectionIcon, { backgroundColor: colors.primaryLight + '12' }]}>
                            <MaterialCommunityIcons name="train" size={18} color={colors.primaryLight} />
                        </View>
                        <Text style={styles.sectionTitle}>Railway Line</Text>
                    </View>
                    <View style={styles.optionsRow}>
                        <OptionCard icon="train" title="Western" subtitle="WR" selected={railwayLine === 'Western'} onPress={() => setRailwayLine('Western')} />
                        <OptionCard icon="train" title="Central" subtitle="CR" selected={railwayLine === 'Central'} onPress={() => setRailwayLine('Central')} />
                    </View>

                    {/* Class */}
                    <View style={styles.sectionHeaderRow}>
                        <View style={[styles.sectionIcon, { backgroundColor: colors.success + '12' }]}>
                            <MaterialCommunityIcons name="train-car" size={18} color={colors.success} />
                        </View>
                        <Text style={styles.sectionTitle}>Travel Class</Text>
                    </View>
                    <View style={styles.optionsRow}>
                        <OptionCard icon="star" title="First" subtitle="₹ Higher" selected={classType === 'first'} onPress={() => setClassType('first')} />
                        <OptionCard icon="train" title="Second" subtitle="₹ Standard" selected={classType === 'second'} onPress={() => setClassType('second')} />
                    </View>

                    {/* Duration */}
                    <View style={styles.sectionHeaderRow}>
                        <View style={[styles.sectionIcon, { backgroundColor: colors.warning + '12' }]}>
                            <MaterialCommunityIcons name="calendar-month" size={18} color={colors.warning} />
                        </View>
                        <Text style={styles.sectionTitle}>Pass Duration</Text>
                    </View>
                    <View style={styles.optionsRow}>
                        <OptionCard icon="calendar-month" title="Monthly" subtitle="30 days" selected={duration === 'monthly'} onPress={() => setDuration('monthly')} />
                        <OptionCard icon="calendar-range" title="Quarterly" subtitle="90 days" selected={duration === 'quarterly'} onPress={() => setDuration('quarterly')} />
                    </View>

                    {/* Last Pass */}
                    <View style={styles.sectionHeaderRow}>
                        <View style={[styles.sectionIcon, { backgroundColor: colors.accent + '12' }]}>
                            <MaterialCommunityIcons name="history" size={18} color={colors.accent} />
                        </View>
                        <Text style={styles.sectionTitle}>Last Pass Details</Text>
                        <View style={styles.mandatoryBadge}>
                            <MaterialCommunityIcons name="asterisk" size={8} color={colors.error} />
                            <Text style={styles.mandatoryText}>Required</Text>
                        </View>
                    </View>
                    <View style={styles.formCard}>
                        {/* Last Pass ID - Alphanumeric */}
                        <View style={styles.inputContainer}>
                            <View style={[styles.inputIcon, { backgroundColor: colors.accent + '10' }]}>
                                <MaterialCommunityIcons name="identifier" size={18} color={colors.accent} />
                            </View>
                            <TextInput
                                label="Last Pass ID (Alphanumeric)"
                                value={lastPassId}
                                onChangeText={handleLastPassIdChange}
                                style={styles.input}
                                mode="flat"
                                activeUnderlineColor={errors.lastPassId ? colors.error : colors.accent}
                                underlineColor={errors.lastPassId ? colors.error + '50' : 'transparent'}
                                textColor={colors.textPrimary}
                                autoCapitalize="characters"
                                theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                            />
                        </View>
                        {errors.lastPassId ? (
                            <View style={styles.errorRow}>
                                <MaterialCommunityIcons name="alert-circle" size={12} color={colors.error} />
                                <Text style={styles.errorText}>{errors.lastPassId}</Text>
                            </View>
                        ) : (
                            <Text style={styles.helperText}>Only letters and numbers (A-Z, 0-9)</Text>
                        )}

                        <View style={styles.datePickerDivider} />

                        {/* Date Pickers */}
                        <View style={styles.row}>
                            <View style={{ flex: 1, marginRight: 8 }}>
                                <Text style={styles.dateLabel}>Start Date *</Text>
                                <TouchableOpacity
                                    onPress={() => handleDateInput('start')}
                                    activeOpacity={0.8}
                                    style={[styles.datePickerBtn, errors.lastPassStart ? styles.datePickerBtnError : null]}
                                >
                                    <MaterialCommunityIcons
                                        name="calendar"
                                        size={18}
                                        color={lastPassStart ? colors.accent : colors.textMuted}
                                    />
                                    <Text style={[styles.datePickerText, !lastPassStart && styles.datePickerPlaceholder]}>
                                        {lastPassStart ? formatDateDisplay(lastPassStart) : 'Select date'}
                                    </Text>
                                </TouchableOpacity>
                                {errors.lastPassStart ? (
                                    <View style={styles.errorRow}>
                                        <MaterialCommunityIcons name="alert-circle" size={12} color={colors.error} />
                                        <Text style={styles.errorText}>{errors.lastPassStart}</Text>
                                    </View>
                                ) : null}
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.dateLabel}>End Date *</Text>
                                <TouchableOpacity
                                    onPress={() => handleDateInput('end')}
                                    activeOpacity={0.8}
                                    style={[styles.datePickerBtn, errors.lastPassEnd ? styles.datePickerBtnError : null]}
                                >
                                    <MaterialCommunityIcons
                                        name="calendar-check"
                                        size={18}
                                        color={lastPassEnd ? colors.success : colors.textMuted}
                                    />
                                    <Text style={[styles.datePickerText, !lastPassEnd && styles.datePickerPlaceholder]}>
                                        {lastPassEnd ? formatDateDisplay(lastPassEnd) : 'Select date'}
                                    </Text>
                                </TouchableOpacity>
                                {errors.lastPassEnd ? (
                                    <View style={styles.errorRow}>
                                        <MaterialCommunityIcons name="alert-circle" size={12} color={colors.error} />
                                        <Text style={styles.errorText}>{errors.lastPassEnd}</Text>
                                    </View>
                                ) : null}
                            </View>
                        </View>
                    </View>

                    {/* Submit */}
                    <TouchableOpacity
                        onPress={handleSubmit}
                        disabled={loading}
                        activeOpacity={0.85}
                        style={styles.submitWrap}
                    >
                        <LinearGradient
                            colors={loading ? [colors.textMuted, colors.textMuted] : [colors.accent, colors.primaryDark]}
                            style={styles.submitButton}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                        >
                            {loading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <MaterialCommunityIcons name="send" size={20} color="#fff" />
                                    <Text style={styles.submitText}>Submit Application</Text>
                                </>
                            )}
                        </LinearGradient>
                    </TouchableOpacity>
                </ScrollView>
            </Animated.View>

            {/* Date Input Modal (Mobile) */}
            <Modal
                visible={dateModalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setDateModalVisible(false)}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                    style={modalStyles.overlay}
                >
                    <TouchableOpacity
                        style={StyleSheet.absoluteFill}
                        activeOpacity={1}
                        onPress={() => setDateModalVisible(false)}
                    />
                    <View style={modalStyles.content}>
                        <View style={modalStyles.header}>
                            <View style={[modalStyles.icon, { backgroundColor: colors.accent + '12' }]}>
                                <MaterialCommunityIcons
                                    name={dateModalType === 'start' ? 'calendar' : 'calendar-check'}
                                    size={22}
                                    color={colors.accent}
                                />
                            </View>
                            <Text style={modalStyles.title}>
                                {dateModalType === 'start' ? 'Start Date' : 'End Date'}
                            </Text>
                        </View>
                        <Text style={modalStyles.hint}>Enter date in DD/MM/YYYY format</Text>
                        <TextInput
                            value={dateModalValue}
                            onChangeText={handleDateChange}
                            placeholder="DD/MM/YYYY"
                            style={modalStyles.input}
                            mode="outlined"
                            outlineColor={colors.purpleBorder}
                            activeOutlineColor={colors.accent}
                            textColor={colors.textPrimary}
                            keyboardType="numeric"
                            maxLength={10}
                            autoFocus
                            theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                        />
                        <View style={modalStyles.buttons}>
                            <TouchableOpacity
                                onPress={() => setDateModalVisible(false)}
                                style={modalStyles.cancelBtn}
                            >
                                <Text style={modalStyles.cancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleDateModalConfirm}
                                activeOpacity={0.85}
                                style={modalStyles.confirmBtn}
                            >
                                <LinearGradient
                                    colors={[colors.accent, colors.primaryDark]}
                                    style={modalStyles.confirmGradient}
                                    start={{ x: 0, y: 0 }}
                                    end={{ x: 1, y: 0 }}
                                >
                                    <MaterialCommunityIcons name="check" size={18} color="#fff" />
                                    <Text style={modalStyles.confirmText}>Confirm</Text>
                                </LinearGradient>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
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
    loadingIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.purpleTint,
        justifyContent: 'center',
        alignItems: 'center',
    },

    // Header
    headerWrap: { flexShrink: 0 },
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
        backgroundColor: 'rgba(255,219,253,0.15)', // Pink blob
    },
    headerDecor2: {
        position: 'absolute', bottom: -50, left: -20,
        width: 140, height: 140, borderRadius: 70,
        backgroundColor: 'rgba(201,190,255,0.12)', // Lavender blob
    },
    backgroundBlob1: {
        position: 'absolute', top: '25%', left: -60,
        width: 240, height: 240, borderRadius: 120,
        backgroundColor: colors.pinkSurface,
        opacity: 0.4, transform: [{ scale: 1.5 }],
    },
    backgroundBlob2: {
        position: 'absolute', bottom: '10%', right: -80,
        width: 300, height: 300, borderRadius: 150,
        backgroundColor: colors.purpleTint,
        opacity: 0.3, transform: [{ scale: 1.2 }],
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: spacing.md,
    },
    backCircle: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.12)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
    },
    headerCenter: { alignItems: 'center' },
    headerTitle: {
        fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2,
    },
    headerIconWrap: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center', alignItems: 'center',
    },
    stepRow: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    },
    stepDot: {
        width: 8, height: 8, borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.7)',
    },
    stepLine: {
        width: 30, height: 2, borderRadius: 1,
        backgroundColor: 'rgba(255,255,255,0.25)', marginHorizontal: 4,
    },

    // Content
    content: {
        flex: 1, minHeight: 0,
        ...Platform.select({
            web: { overflow: 'auto' as any },
            default: {},
        }),
    },
    scrollContent: {
        padding: spacing.lg, paddingBottom: 120,
    },

    // Section headers
    sectionHeaderRow: {
        flexDirection: 'row', alignItems: 'center',
        marginBottom: spacing.md, marginTop: spacing.lg,
    },
    sectionIcon: {
        width: 32, height: 32, borderRadius: 10,
        justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm,
    },
    sectionTitle: {
        fontSize: 16, fontWeight: '700', color: colors.textPrimary, flex: 1,
    },
    mandatoryBadge: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.error + '10', paddingHorizontal: spacing.sm,
        paddingVertical: 3, borderRadius: borderRadius.full,
    },
    mandatoryText: {
        fontSize: 10, fontWeight: '700', color: colors.error, marginLeft: 3, letterSpacing: 0.3,
    },
    errorRow: {
        flexDirection: 'row', alignItems: 'center', marginTop: 4, marginLeft: 50, marginBottom: 4,
    },
    errorText: {
        fontSize: 11, color: colors.error, fontWeight: '600', marginLeft: 4,
    },
    helperText: {
        fontSize: 11, color: colors.textMuted, marginLeft: 50, marginTop: 2, marginBottom: 4,
    },
    datePickerDivider: {
        height: 1, backgroundColor: colors.purpleBorder, marginVertical: spacing.md,
    },
    dateLabel: {
        fontSize: 12, color: colors.textSecondary, fontWeight: '600', marginBottom: 6,
    },
    datePickerBtn: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.surfaceLight, borderRadius: borderRadius.lg,
        paddingVertical: 14, paddingHorizontal: spacing.md,
        borderWidth: 1.5, borderColor: colors.purpleBorder,
    },
    datePickerBtnError: {
        borderColor: colors.error + '60',
    },
    datePickerText: {
        fontSize: 14, fontWeight: '600', color: colors.textPrimary, marginLeft: spacing.sm,
    },
    datePickerPlaceholder: {
        color: colors.textMuted, fontWeight: '500',
    },

    // Form card
    formCard: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xl,
        padding: spacing.lg, borderWidth: 1, borderColor: colors.purpleBorder,
        ...Platform.select({
            web: { boxShadow: '0 2px 12px rgba(124,58,237,0.06)' } as any,
            default: { elevation: 2, shadowColor: colors.accent, shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 } },
        }),
    },
    inputContainer: { flexDirection: 'row', alignItems: 'center' },
    inputIcon: {
        width: 38, height: 38, borderRadius: 12,
        justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm,
    },
    input: { flex: 1, backgroundColor: 'transparent' },
    inputLabel: { fontSize: 12, color: colors.textMuted, marginBottom: 6 },
    fixedStationChip: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.surfaceLight, borderRadius: borderRadius.lg,
        paddingVertical: 12, paddingHorizontal: spacing.md,
        borderWidth: 1.5, borderColor: colors.accent + '30',
    },
    fixedStationText: {
        fontSize: 15, fontWeight: '700', color: colors.textPrimary,
        marginLeft: spacing.sm, flex: 1,
    },
    fixedStationLock: {
        width: 24, height: 24, borderRadius: 12,
        backgroundColor: colors.purpleTint, justifyContent: 'center', alignItems: 'center',
    },
    row: { flexDirection: 'row' },

    // Route connector
    routeConnector: {
        flexDirection: 'row', alignItems: 'center', marginLeft: 18, paddingVertical: spacing.xs,
    },
    routeDotSmall: {
        width: 5, height: 5, borderRadius: 3, backgroundColor: colors.purpleBorder,
    },
    routeLineVert: {
        width: 2, height: 18, backgroundColor: colors.purpleBorder,
        marginHorizontal: 2, transform: [{ rotate: '90deg' }],
    },

    // Station chips
    stationChipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    stationChip: {
        paddingHorizontal: 16, paddingVertical: 8, borderRadius: borderRadius.full,
        borderWidth: 1.5, borderColor: colors.purpleBorder, backgroundColor: colors.surface,
    },
    stationChipSelected: {
        borderColor: colors.accent, backgroundColor: colors.accent + '10',
    },
    chipDot: {
        position: 'absolute', top: 4, right: 4,
        width: 6, height: 6, borderRadius: 3, backgroundColor: colors.accent,
    },
    stationChipText: { fontSize: 14, color: colors.textSecondary, fontWeight: '500' },
    stationChipTextSelected: { color: colors.accent, fontWeight: '700' },

    // Option cards
    optionsRow: { flexDirection: 'row', marginHorizontal: -spacing.xs },
    optionCard: {
        flex: 1, margin: spacing.xs, backgroundColor: colors.surface,
        borderRadius: borderRadius.xl, padding: spacing.lg, alignItems: 'center',
        borderWidth: 1.5, borderColor: colors.purpleBorder, overflow: 'hidden',
        ...Platform.select({
            web: { boxShadow: '0 2px 8px rgba(124,58,237,0.04)' } as any,
            default: { elevation: 1 },
        }),
    },
    optionCardSelected: {
        borderColor: colors.accent, backgroundColor: colors.accent + '06',
    },
    optionIconWrap: {
        width: 44, height: 44, borderRadius: 14,
        backgroundColor: colors.surfaceLight, justifyContent: 'center', alignItems: 'center',
        marginBottom: spacing.sm,
    },
    optionTitle: {
        fontSize: 14, fontWeight: '700', color: colors.textSecondary,
    },
    optionTitleSelected: { color: colors.accent },
    optionSubtitle: {
        fontSize: 11, color: colors.textMuted, marginTop: 2,
    },
    checkIcon: {
        position: 'absolute', top: spacing.sm, right: spacing.sm,
        width: 20, height: 20, borderRadius: 10,
        backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center',
    },

    // Submit
    submitWrap: { marginTop: spacing.xl, borderRadius: borderRadius.lg, overflow: 'hidden' },
    submitButton: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        paddingVertical: 16,
    },
    submitText: {
        fontSize: 16, fontWeight: '700', color: '#fff', marginLeft: spacing.sm,
    },

    // Cooldown
    cooldownIconWrap: {
        width: 100, height: 100, borderRadius: 50,
        backgroundColor: colors.purpleTint, justifyContent: 'center', alignItems: 'center',
        marginBottom: spacing.lg, borderWidth: 2, borderColor: colors.purpleBorder,
    },
    cooldownTimerBox: {
        backgroundColor: colors.purpleTint, borderRadius: borderRadius.xl,
        paddingHorizontal: spacing.xxl, paddingVertical: spacing.lg,
        marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.purpleBorder,
        alignItems: 'center',
    },
    cooldownTimerText: {
        fontSize: 48, fontWeight: '800', color: colors.accent, textAlign: 'center',
    },
    cooldownTimerLabel: {
        fontSize: 12, color: colors.textMuted, textAlign: 'center', marginTop: 4,
    },
    cooldownBackBtn: { borderRadius: borderRadius.lg, overflow: 'hidden', width: '100%', maxWidth: 300 },
    cooldownBackBtnGradient: { paddingVertical: 15, alignItems: 'center' },
})

const modalStyles = StyleSheet.create({
    overlay: {
        flex: 1, backgroundColor: 'rgba(30, 27, 75, 0.5)',
        justifyContent: 'center', padding: spacing.xl,
    },
    content: {
        backgroundColor: colors.surface, borderRadius: borderRadius.xl,
        padding: spacing.xl, borderWidth: 1, borderColor: colors.purpleBorder,
        ...Platform.select({
            web: { boxShadow: '0 8px 32px rgba(124,58,237,0.2)' } as any,
            default: { elevation: 16, shadowColor: colors.accent, shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
        }),
    },
    header: {
        flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm,
    },
    icon: {
        width: 40, height: 40, borderRadius: 14,
        justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm,
    },
    title: {
        fontSize: 20, fontWeight: '800', color: colors.textPrimary,
    },
    hint: {
        fontSize: 13, color: colors.textMuted, marginBottom: spacing.md,
    },
    input: {
        backgroundColor: colors.surfaceLight, marginBottom: spacing.lg,
    },
    buttons: {
        flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center',
    },
    cancelBtn: {
        paddingHorizontal: spacing.lg, paddingVertical: spacing.sm + 4,
        marginRight: spacing.sm,
    },
    cancelText: {
        fontSize: 14, fontWeight: '600', color: colors.textSecondary,
    },
    confirmBtn: {
        borderRadius: borderRadius.lg, overflow: 'hidden',
    },
    confirmGradient: {
        flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: spacing.lg, paddingVertical: spacing.sm + 4,
    },
    confirmText: {
        fontSize: 14, fontWeight: '700', color: '#fff', marginLeft: spacing.xs,
    },
})

