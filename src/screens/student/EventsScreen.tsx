import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, Image, RefreshControl, StatusBar, Dimensions, Modal } from 'react-native'
import { Text, Card, Title, Paragraph, ActivityIndicator, Searchbar, IconButton, Button } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius } from '../../constants/theme'
import { Event } from '../../types'

const { width } = Dimensions.get('window')

export default function EventsScreen() {
    const navigation = useNavigation()
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)

    const fetchEvents = async () => {
        try {
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .order('event_date', { ascending: true })

            if (error) {
                console.error('Error fetching events:', error)
            } else {
                setEvents(data || [])
            }
        } catch (e) {
            console.error('Error:', e)
        }
        setLoading(false)
    }

    const onRefresh = async () => {
        setRefreshing(true)
        await fetchEvents()
        setRefreshing(false)
    }

    useEffect(() => {
        fetchEvents()
    }, [])

    const filteredEvents = events.filter(event =>
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Title style={styles.headerTitle}>Campus Events</Title>
                <View style={{ width: 24 }} />
            </View>

            <View style={styles.searchContainer}>
                <Searchbar
                    placeholder="Search events..."
                    onChangeText={setSearchQuery}
                    value={searchQuery}
                    style={styles.searchBar}
                    inputStyle={styles.searchInput}
                    iconColor={colors.accent}
                    placeholderTextColor={colors.textMuted}
                />
            </View>

            <ScrollView
                style={styles.content}
                contentContainerStyle={styles.scrollContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
                }
            >
                {loading ? (
                    <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
                ) : filteredEvents.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons name="calendar-blank" size={64} color={colors.textMuted} />
                        <Text style={styles.emptyTitle}>No Events Found</Text>
                        <Text style={styles.emptySubtitle}>Check back later for exciting updates!</Text>
                    </View>
                ) : (
                    filteredEvents.map((event) => (
                        <Card
                            key={event.id}
                            style={styles.eventCard}
                            onPress={() => setSelectedEvent(event)}
                        >
                            {event.image_url ? (
                                <Card.Cover source={{ uri: event.image_url }} style={styles.cardImage} />
                            ) : (
                                <View style={styles.imagePlaceholder}>
                                    <MaterialCommunityIcons name="image-outline" size={48} color={colors.textMuted} />
                                </View>
                            )}
                            <Card.Content style={styles.cardContent}>
                                <View style={styles.dateBadge}>
                                    <Text style={styles.dateBadgeText}>
                                        {event.event_date ? new Date(event.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}
                                    </Text>
                                </View>
                                <Title style={styles.eventTitle}>{event.title}</Title>
                                <Paragraph style={styles.eventDescription} numberOfLines={2}>
                                    {event.description}
                                </Paragraph>

                                <View style={styles.footer}>
                                    <View style={styles.footerItem}>
                                        <MaterialCommunityIcons name="clock-outline" size={16} color={colors.accent} />
                                        <Text style={styles.footerText}>
                                            {event.event_date ? new Date(event.event_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBD'}
                                        </Text>
                                    </View>
                                    <View style={styles.detailsBtn}>
                                        <Text style={styles.detailsBtnText}>View Details</Text>
                                        <MaterialCommunityIcons name="chevron-right" size={16} color={colors.accent} />
                                    </View>
                                </View>
                            </Card.Content>
                        </Card>
                    ))
                )}
            </ScrollView>

            {/* Event Detail Modal */}
            <Modal
                visible={!!selectedEvent}
                transparent
                animationType="slide"
                onRequestClose={() => setSelectedEvent(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Title style={styles.modalTitle}>{selectedEvent?.title}</Title>
                            <IconButton
                                icon="close"
                                size={24}
                                iconColor={colors.textPrimary}
                                onPress={() => setSelectedEvent(null)}
                            />
                        </View>
                        <ScrollView style={styles.modalScroll}>
                            {selectedEvent?.image_url && (
                                <Image source={{ uri: selectedEvent.image_url }} style={styles.modalImage} />
                            )}
                            <View style={styles.modalInfoBar}>
                                <View style={styles.modalInfoItem}>
                                    <MaterialCommunityIcons name="calendar" size={20} color={colors.accent} />
                                    <Text style={styles.modalInfoText}>
                                        {selectedEvent?.event_date ? new Date(selectedEvent.event_date).toLocaleDateString(undefined, { dateStyle: 'long' }) : 'TBD'}
                                    </Text>
                                </View>
                                <View style={styles.modalInfoItem}>
                                    <MaterialCommunityIcons name="clock-outline" size={20} color={colors.accent} />
                                    <Text style={styles.modalInfoText}>
                                        {selectedEvent?.event_date ? new Date(selectedEvent.event_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'TBD'}
                                    </Text>
                                </View>
                            </View>
                            <Paragraph style={styles.modalDescription}>
                                {selectedEvent?.description}
                            </Paragraph>
                        </ScrollView>
                        <Button
                            mode="contained"
                            onPress={() => setSelectedEvent(null)}
                            style={styles.modalCloseBtn}
                            buttonColor={colors.accent}
                        >
                            Back to Events
                        </Button>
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
    searchContainer: {
        padding: spacing.lg,
        backgroundColor: colors.primaryDark,
        borderBottomLeftRadius: borderRadius.xl,
        borderBottomRightRadius: borderRadius.xl,
    },
    searchBar: {
        backgroundColor: colors.surface,
        elevation: 0,
        borderRadius: borderRadius.lg,
        height: 50,
    },
    searchInput: {
        fontSize: 15,
        color: colors.textPrimary,
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: 40,
    },
    eventCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        marginBottom: spacing.lg,
        overflow: 'hidden',
        elevation: 4,
    },
    cardImage: {
        height: 180,
    },
    imagePlaceholder: {
        height: 180,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardContent: {
        paddingTop: spacing.md,
    },
    dateBadge: {
        position: 'absolute',
        top: -160,
        right: spacing.md,
        backgroundColor: colors.accent,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.md,
        elevation: 5,
    },
    dateBadgeText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 12,
    },
    eventTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginTop: spacing.xs,
    },
    eventDescription: {
        fontSize: 14,
        color: colors.textSecondary,
        marginVertical: spacing.sm,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: spacing.md,
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.surfaceLight,
    },
    footerItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        color: colors.textMuted,
        marginLeft: spacing.xs,
    },
    detailsBtn: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    detailsBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: colors.accent,
        marginRight: 2,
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: colors.surface,
        borderTopLeftRadius: borderRadius.xxl,
        borderTopRightRadius: borderRadius.xxl,
        padding: spacing.xl,
        maxHeight: '85%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.md,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.textPrimary,
        flex: 1,
    },
    modalScroll: {
        marginBottom: spacing.xl,
    },
    modalImage: {
        width: '100%',
        height: 200,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.lg,
    },
    modalInfoBar: {
        flexDirection: 'row',
        marginBottom: spacing.lg,
        backgroundColor: colors.surfaceLight,
        padding: spacing.md,
        borderRadius: borderRadius.md,
    },
    modalInfoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: spacing.xl,
    },
    modalInfoText: {
        color: colors.textPrimary,
        marginLeft: spacing.sm,
        fontSize: 14,
    },
    modalDescription: {
        fontSize: 16,
        lineHeight: 24,
        color: colors.textSecondary,
    },
    modalCloseBtn: {
        borderRadius: borderRadius.md,
    },
})
