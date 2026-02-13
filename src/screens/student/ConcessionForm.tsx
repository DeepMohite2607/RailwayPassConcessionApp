import React, { useState } from 'react'
import { View, StyleSheet, ScrollView, Alert, StatusBar, TouchableOpacity, Dimensions, ToastAndroid, Platform } from 'react-native'
import { Text, TextInput, Button, Title, Paragraph, ActivityIndicator } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { supabase, isSupabaseConfigured } from '../../services/supabase'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, borderRadius } from '../../constants/theme'

const { width } = Dimensions.get('window')

interface OptionCardProps {
    icon: string
    title: string
    selected: boolean
    onPress: () => void
}

function OptionCard({ icon, title, selected, onPress }: OptionCardProps) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[styles.optionCard, selected && styles.optionCardSelected]}
        >
            <MaterialCommunityIcons
                name={icon as any}
                size={24}
                color={selected ? colors.accent : colors.textMuted}
            />
            <Text style={[styles.optionTitle, selected && styles.optionTitleSelected]}>{title}</Text>
            {selected && (
                <View style={styles.checkIcon}>
                    <MaterialCommunityIcons name="check" size={14} color="#fff" />
                </View>
            )}
        </TouchableOpacity>
    )
}

export default function ConcessionForm() {
    const navigation = useNavigation()
    const { user, isGuest } = useAuthStore()
    const [loading, setLoading] = useState(false)

    // Form fields - matching your database schema
    const [fromStation, setFromStation] = useState('')
    const [toStation, setToStation] = useState('')
    const [classType, setClassType] = useState('second')
    const [duration, setDuration] = useState('monthly')
    const [railwayLine, setRailwayLine] = useState('Western')
    const [lastPassId, setLastPassId] = useState('')
    const [lastPassStart, setLastPassStart] = useState('')
    const [lastPassEnd, setLastPassEnd] = useState('')

    async function handleSubmit() {
        if (!fromStation || !toStation) {
            Alert.alert('Missing Information', 'Please fill in all required fields')
            return
        }

        // Handle Guest Mode
        if (isGuest) {
            Alert.alert('Demo Mode', 'Application simulated! In real mode, this would be saved.', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ])
            return
        }

        // Check if Supabase is configured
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
            console.log('Submitting concession for user:', user.id)

            // Insert into 'concessions' table matching your schema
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
                    last_pass_start_date: lastPassStart || null,
                    last_pass_end_date: lastPassEnd || null,
                    status: 'pending'
                })
                .select()

            if (error) {
                console.error('Supabase error:', error)
                throw error
            }

            console.log('Concession submitted:', data)

            if (Platform.OS === 'android') {
                ToastAndroid.show('Application submitted successfully', ToastAndroid.LONG)
            }

            ; (navigation as any).navigate('StudentApp', { screen: 'Dashboard', params: { submitted: true } })
        } catch (error: any) {
            console.error('Submission error:', error)
            Alert.alert('Submission Failed', error.message || 'An unknown error occurred')
        } finally {
            setLoading(false)
        }
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <View style={styles.headerContent}>
                    <View style={styles.headerIcon}>
                        <MaterialCommunityIcons name="ticket-confirmation" size={32} color={colors.accent} />
                    </View>
                    <Title style={styles.headerTitle}>New Application</Title>
                    <Paragraph style={styles.headerSubtitle}>Apply for railway concession pass</Paragraph>
                </View>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                {/* Route Section */}
                <Text style={styles.sectionTitle}>Route Details</Text>
                <View style={styles.formCard}>
                    <View style={styles.inputContainer}>
                        <View style={styles.inputIcon}>
                            <MaterialCommunityIcons name="map-marker" size={20} color={colors.accent} />
                        </View>
                        <TextInput
                            label="From Station"
                            value={fromStation}
                            onChangeText={setFromStation}
                            style={styles.input}
                            mode="flat"
                            underlineColor="transparent"
                            activeUnderlineColor={colors.accent}
                            textColor={colors.textPrimary}
                            placeholderTextColor={colors.textMuted}
                            theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                        />
                    </View>

                    <View style={styles.routeConnector}>
                        <View style={styles.routeDot} />
                        <View style={styles.routeLine} />
                        <View style={styles.routeDot} />
                    </View>

                    <View style={styles.inputContainer}>
                        <View style={styles.inputIcon}>
                            <MaterialCommunityIcons name="map-marker-check" size={20} color={colors.success} />
                        </View>
                        <TextInput
                            label="To Station"
                            value={toStation}
                            onChangeText={setToStation}
                            style={styles.input}
                            mode="flat"
                            underlineColor="transparent"
                            activeUnderlineColor={colors.accent}
                            textColor={colors.textPrimary}
                            placeholderTextColor={colors.textMuted}
                            theme={{ colors: { onSurfaceVariant: colors.textMuted } }}
                        />
                    </View>
                </View>

                {/* Railway Line Selection */}
                <Text style={styles.sectionTitle}>Railway Line</Text>
                <View style={styles.optionsRow}>
                    <OptionCard
                        icon="train"
                        title="Western"
                        selected={railwayLine === 'Western'}
                        onPress={() => setRailwayLine('Western')}
                    />
                    <OptionCard
                        icon="train"
                        title="Central"
                        selected={railwayLine === 'Central'}
                        onPress={() => setRailwayLine('Central')}
                    />
                </View>

                {/* Class Selection */}
                <Text style={styles.sectionTitle}>Travel Class</Text>
                <View style={styles.optionsRow}>
                    <OptionCard
                        icon="train-car"
                        title="First Class"
                        selected={classType === 'first'}
                        onPress={() => setClassType('first')}
                    />
                    <OptionCard
                        icon="train"
                        title="Second Class"
                        selected={classType === 'second'}
                        onPress={() => setClassType('second')}
                    />
                </View>

                {/* Duration Selection */}
                <Text style={styles.sectionTitle}>Pass Duration</Text>
                <View style={styles.optionsRow}>
                    <OptionCard
                        icon="calendar-month"
                        title="Monthly"
                        selected={duration === 'monthly'}
                        onPress={() => setDuration('monthly')}
                    />
                    <OptionCard
                        icon="calendar-range"
                        title="Quarterly"
                        selected={duration === 'quarterly'}
                        onPress={() => setDuration('quarterly')}
                    />
                </View>

                {/* Last Pass Details */}
                <Text style={styles.sectionTitle}>Last Pass Details (if any)</Text>
                <View style={styles.formCard}>
                    <TextInput
                        label="Last Pass ID"
                        value={lastPassId}
                        onChangeText={setLastPassId}
                        style={styles.input}
                        mode="flat"
                        activeUnderlineColor={colors.accent}
                        textColor={colors.textPrimary}
                    />
                    <View style={styles.row}>
                        <TextInput
                            label="Start Date (YYYY-MM-DD)"
                            value={lastPassStart}
                            onChangeText={setLastPassStart}
                            style={[styles.input, { flex: 1, marginRight: 8 }]}
                            mode="flat"
                            activeUnderlineColor={colors.accent}
                            textColor={colors.textPrimary}
                        />
                        <TextInput
                            label="End Date (YYYY-MM-DD)"
                            value={lastPassEnd}
                            onChangeText={setLastPassEnd}
                            style={[styles.input, { flex: 1 }]}
                            mode="flat"
                            activeUnderlineColor={colors.accent}
                            textColor={colors.textPrimary}
                        />
                    </View>
                </View>

                {/* Submit Button */}
                <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={loading}
                    style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <>
                            <MaterialCommunityIcons name="send" size={20} color="#fff" />
                            <Text style={styles.submitText}>Submit Application</Text>
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </View >
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        paddingTop: 50,
        paddingBottom: spacing.xl,
        paddingHorizontal: spacing.lg,
        backgroundColor: colors.primaryDark,
    },
    backButton: {
        marginBottom: spacing.md,
    },
    headerContent: {
        alignItems: 'center',
    },
    headerIcon: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(233, 69, 96, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    headerSubtitle: {
        fontSize: 14,
        color: colors.textSecondary,
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: 100,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.md,
        marginTop: spacing.md,
    },
    formCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    inputIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.sm,
    },
    input: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    row: {
        flexDirection: 'row',
    },
    routeConnector: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 18,
        paddingVertical: spacing.xs,
    },
    routeDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: colors.textMuted,
    },
    routeLine: {
        width: 2,
        height: 20,
        backgroundColor: colors.textMuted,
        marginHorizontal: 2,
        transform: [{ rotate: '90deg' }],
    },
    optionsRow: {
        flexDirection: 'row',
        marginHorizontal: -spacing.xs,
    },
    optionCard: {
        flex: 1,
        margin: spacing.xs,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        padding: spacing.md,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    optionCardSelected: {
        borderColor: colors.accent,
        backgroundColor: 'rgba(233, 69, 96, 0.1)',
    },
    optionTitle: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: spacing.sm,
    },
    optionTitleSelected: {
        color: colors.accent,
        fontWeight: 'bold',
    },
    checkIcon: {
        position: 'absolute',
        top: spacing.sm,
        right: spacing.sm,
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: colors.accent,
        justifyContent: 'center',
        alignItems: 'center',
    },
    submitButton: {
        marginTop: spacing.xl,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.accent,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.md,
    },
    submitButtonDisabled: {
        backgroundColor: colors.textMuted,
    },
    submitText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
        marginLeft: spacing.sm,
    },
})
