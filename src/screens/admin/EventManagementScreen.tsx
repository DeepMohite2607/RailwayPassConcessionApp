import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native'
import { Text, Card, Title, Paragraph, ActivityIndicator, TextInput, Button, FAB } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius } from '../../constants/theme'
import { Event } from '../../types'

export default function EventManagementScreen() {
    const navigation = useNavigation()
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)

    // New event form state
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [imageUrl, setImageUrl] = useState('')
    const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0])

    const fetchEvents = async () => {
        try {
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) {
                console.error(error)
            } else {
                setEvents(data || [])
            }
        } catch (e) {
            console.error(e)
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchEvents()
    }, [])

    const handleAddEvent = async () => {
        if (!title) {
            Alert.alert('Error', 'Title is required')
            return
        }

        setLoading(true)
        try {
            const { error } = await supabase
                .from('events')
                .insert({
                    title,
                    description,
                    image_url: imageUrl || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80',
                    event_date: eventDate || new Date().toISOString()
                })

            if (error) throw error

            Alert.alert('Success', 'Event added successfully')
            setTitle('')
            setDescription('')
            setImageUrl('')
            setShowAddForm(false)
            fetchEvents()
        } catch (e: any) {
            Alert.alert('Error', e.message)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteEvent = async (id: string) => {
        Alert.alert(
            'Delete Event',
            'Are you sure you want to delete this event?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        const { error } = await supabase
                            .from('events')
                            .delete()
                            .eq('id', id)

                        if (!error) fetchEvents()
                    }
                }
            ]
        )
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <Title style={styles.headerTitle}>Manage Events</Title>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                {showAddForm && (
                    <Card style={styles.formCard}>
                        <Card.Content>
                            <Title style={styles.formTitle}>Add New Event</Title>
                            <TextInput
                                label="Event Title"
                                value={title}
                                onChangeText={setTitle}
                                style={styles.input}
                                mode="outlined"
                                outlineColor={colors.surfaceLight}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                            />
                            <TextInput
                                label="Description"
                                value={description}
                                onChangeText={setDescription}
                                style={styles.input}
                                mode="outlined"
                                multiline
                                numberOfLines={3}
                                outlineColor={colors.surfaceLight}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                            />
                            <TextInput
                                label="Image URL"
                                placeholder="https://example.com/image.jpg"
                                value={imageUrl}
                                onChangeText={setImageUrl}
                                style={styles.input}
                                mode="outlined"
                                outlineColor={colors.surfaceLight}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                            />
                            <TextInput
                                label="Event Date (YYYY-MM-DD)"
                                placeholder="2024-12-31"
                                value={eventDate}
                                onChangeText={setEventDate}
                                style={styles.input}
                                mode="outlined"
                                outlineColor={colors.surfaceLight}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                                left={<TextInput.Icon icon="calendar" />}
                            />
                            <View style={styles.formButtons}>
                                <Button
                                    mode="outlined"
                                    onPress={() => setShowAddForm(false)}
                                    style={styles.cancelBtn}
                                    textColor={colors.textMuted}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    mode="contained"
                                    onPress={handleAddEvent}
                                    style={styles.submitBtn}
                                    loading={loading}
                                >
                                    Add Event
                                </Button>
                            </View>
                        </Card.Content>
                    </Card>
                )}

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Existing Events</Text>
                    <Text style={styles.sectionCount}>{events.length} total</Text>
                </View>

                {loading && events.length === 0 ? (
                    <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
                ) : events.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons name="calendar-blank" size={64} color={colors.textMuted} />
                        <Text style={styles.emptyTitle}>No Events</Text>
                        <Text style={styles.emptySubtitle}>Tap + to add your first event</Text>
                    </View>
                ) : (
                    events.map((event) => (
                        <Card key={event.id} style={styles.eventCard}>
                            <Card.Content style={styles.eventCardContent}>
                                <View style={styles.eventInfo}>
                                    <Text style={styles.eventTitle}>{event.title}</Text>
                                    <Text style={styles.eventDate}>
                                        {new Date(event.created_at).toLocaleDateString()}
                                    </Text>
                                </View>
                                <TouchableOpacity
                                    onPress={() => handleDeleteEvent(event.id)}
                                    style={styles.deleteBtn}
                                >
                                    <MaterialCommunityIcons name="delete-outline" size={24} color={colors.error} />
                                </TouchableOpacity>
                            </Card.Content>
                        </Card>
                    ))
                )}
            </ScrollView>

            {!showAddForm && (
                <FAB
                    style={styles.fab}
                    icon="plus"
                    color="#fff"
                    onPress={() => setShowAddForm(true)}
                />
            )}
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
        color: '#FFFFFF',
    },
    content: {
        flex: 1,
        minHeight: 0,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: 100,
    },
    formCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.xl,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
        elevation: 4,
    },
    formTitle: {
        fontSize: 18,
        marginBottom: spacing.md,
        color: colors.textPrimary,
    },
    input: {
        marginBottom: spacing.md,
        backgroundColor: 'transparent',
    },
    formButtons: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: spacing.sm,
    },
    cancelBtn: {
        marginRight: spacing.sm,
        borderColor: colors.surfaceLight,
    },
    submitBtn: {
        backgroundColor: colors.accent,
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
    eventCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        marginBottom: spacing.sm,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    eventCardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    eventInfo: {
        flex: 1,
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    eventDate: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: 2,
    },
    deleteBtn: {
        padding: spacing.sm,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 60,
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
    fab: {
        position: 'absolute',
        margin: 16,
        right: 0,
        bottom: 0,
        backgroundColor: colors.accent,
    },
})
