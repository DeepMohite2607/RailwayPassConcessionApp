import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert, Platform } from 'react-native'
import { Text, Card, Title, Paragraph, ActivityIndicator, TextInput, Button, FAB } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'
import { Event } from '../../types'

export default function EventManagementScreen() {
    const navigation = useNavigation()
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)

    // New event form state
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [selectedImageFile, setSelectedImageFile] = useState<any | null>(null)
    const [selectedImageName, setSelectedImageName] = useState('')
    const [eventDate, setEventDate] = useState(new Date().toISOString().split('T')[0])

    const pickImageFile = () => {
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
                setSelectedImageFile(file)
                setSelectedImageName(file.name || 'image')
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
            let uploadedImageUrl = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=800&q=80'
            if (selectedImageFile) {
                try {
                    uploadedImageUrl = await uploadEventImage(selectedImageFile)
                } catch (uploadError: any) {
                    console.error('Event image upload failed:', uploadError)
                    Alert.alert(
                        'Image Upload Failed',
                        'Event will be published without uploaded image. Please verify Supabase bucket "event-images" and storage policies.',
                    )
                }
            }

            const { error } = await supabase
                .from('events')
                .insert({
                    title,
                    description,
                    image_url: uploadedImageUrl,
                    event_date: eventDate || new Date().toISOString()
                })

            if (error) throw error

            Alert.alert('Success', 'Event added successfully')
            setTitle('')
            setDescription('')
            setSelectedImageFile(null)
            setSelectedImageName('')
            setShowAddForm(false)
            fetchEvents()
        } catch (e: any) {
            Alert.alert('Error', e.message)
        } finally {
            setLoading(false)
        }
    }

    const runDeleteEvent = async (id: string) => {
        setLoading(true)
        try {
            const { error } = await supabase
                .from('events')
                .delete()
                .eq('id', id)

            if (error) throw error

            Alert.alert('Success', 'Event deleted successfully')
            fetchEvents()
        } catch (e: any) {
            console.error('Delete event failed:', e)
            Alert.alert('Delete failed', e?.message || 'You may not have permission to delete this event.')
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteEvent = async (id: string) => {
        if (Platform.OS === 'web') {
            const confirmed = window.confirm('Are you sure you want to delete this event?')
            if (!confirmed) return
            await runDeleteEvent(id)
            return
        }

        Alert.alert(
            'Delete Event',
            'Are you sure you want to delete this event?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        runDeleteEvent(id)
                    }
                }
            ]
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
                    
                    <View style={styles.headerRow}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <View style={styles.backCircle}>
                                <MaterialCommunityIcons name="arrow-left" size={22} color="#FFFFFF" />
                            </View>
                        </TouchableOpacity>
                        <View style={styles.headerCenter}>
                            <Text style={styles.headerTitle}>Manage Events</Text>
                            <Text style={styles.headerSubtitle}>Create & organize campus gatherings</Text>
                        </View>
                        <View style={styles.headerBadge}>
                            <MaterialCommunityIcons name="calendar-edit" size={20} color="rgba(255,255,255,0.6)" />
                        </View>
                    </View>
                </LinearGradient>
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
                            <TouchableOpacity
                                onPress={pickImageFile}
                                style={[styles.input, styles.filePickerBtn]}
                                activeOpacity={0.8}
                            >
                                <MaterialCommunityIcons name="image-plus" size={18} color={colors.accent} />
                                <Text style={styles.filePickerText}>
                                    {selectedImageName ? `Selected: ${selectedImageName}` : 'Upload Event Image'}
                                </Text>
                            </TouchableOpacity>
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
        width: 180, height: 180, borderRadius: 90,
        backgroundColor: 'rgba(255,219,253,0.15)',
    },
    headerDecor2: {
        position: 'absolute', bottom: -50, left: -20,
        width: 120, height: 120, borderRadius: 60,
        backgroundColor: 'rgba(201,190,255,0.12)',
    },
    backgroundBlob1: {
        position: 'absolute', top: '25%', left: -60,
        width: 240, height: 240, borderRadius: 120,
        backgroundColor: colors.pinkSurface,
        opacity: 0.35, transform: [{ scale: 1.5 }],
    },
    backgroundBlob2: {
        position: 'absolute', bottom: '20%', right: -80,
        width: 300, height: 300, borderRadius: 150,
        backgroundColor: colors.purpleTint,
        opacity: 0.25, transform: [{ scale: 1.2 }],
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backButton: {},
    backCircle: {
        width: 44, height: 44, borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.12)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
    },
    headerCenter: { alignItems: 'center' },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5 },
    headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
    headerBadge: {
        width: 44, height: 44, borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center', alignItems: 'center',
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
        borderRadius: borderRadius.xl,
        marginBottom: spacing.xl,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
        elevation: 6,
        paddingTop: spacing.sm,
    },
    formTitle: {
        fontSize: 20,
        fontWeight: '800',
        marginBottom: spacing.lg,
        color: colors.textPrimary,
        letterSpacing: -0.5,
    },
    input: {
        marginBottom: spacing.md,
        backgroundColor: colors.surfaceLight,
    },
    filePickerBtn: {
        minHeight: 56,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.surfaceLight,
        paddingHorizontal: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
    },
    filePickerText: {
        marginLeft: spacing.sm,
        color: colors.textPrimary,
        fontSize: 13,
        fontWeight: '600',
    },
    formButtons: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: spacing.md,
        gap: spacing.sm,
    },
    cancelBtn: {
        borderRadius: borderRadius.lg,
        borderColor: colors.border,
    },
    submitBtn: {
        borderRadius: borderRadius.lg,
        backgroundColor: colors.accent,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: colors.textPrimary,
        letterSpacing: -0.3,
    },
    sectionCount: {
        fontSize: 12,
        fontWeight: '700',
        color: colors.textMuted,
        backgroundColor: colors.purpleTint,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: borderRadius.full,
    },
    eventCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.md,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
        ...Platform.select({
            web: { boxShadow: '0 2px 12px rgba(124,58,237,0.05)' } as any,
            default: { elevation: 2 },
        }),
    },
    eventCardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: spacing.md,
    },
    eventInfo: {
        flex: 1,
    },
    eventTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.textPrimary,
        letterSpacing: -0.2,
    },
    eventDate: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: 4,
        fontWeight: '500',
    },
    deleteBtn: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: colors.errorMuted,
        justifyContent: 'center', alignItems: 'center',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 80,
    },
    emptyTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: colors.textPrimary,
        marginTop: spacing.lg,
    },
    emptySubtitle: {
        fontSize: 14,
        color: colors.textMuted,
        marginTop: spacing.xs,
        textAlign: 'center',
    },
    fab: {
        position: 'absolute',
        margin: 24,
        right: 0,
        bottom: 0,
        backgroundColor: colors.accent,
        borderRadius: borderRadius.xl,
        elevation: 8,
    },
})
