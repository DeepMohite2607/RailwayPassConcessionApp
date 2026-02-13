import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, StatusBar, Modal } from 'react-native'
import { Text, Card, Title, Paragraph, ActivityIndicator, Searchbar, IconButton, Button } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius } from '../../constants/theme'

interface Notice {
    id: string
    title: string
    content: string
    priority: string
    created_at: string
}

export default function NoticesScreen() {
    const navigation = useNavigation()
    const [notices, setNotices] = useState<Notice[]>([])
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null)

    const fetchNotices = async () => {
        try {
            const { data, error } = await supabase
                .from('notices')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) {
                console.error('Error fetching notices:', error)
            } else {
                setNotices(data || [])
            }
        } catch (e) {
            console.error('Error:', e)
        }
        setLoading(false)
    }

    const onRefresh = async () => {
        setRefreshing(true)
        await fetchNotices()
        setRefreshing(false)
    }

    useEffect(() => {
        fetchNotices()
    }, [])

    const filteredNotices = notices.filter(notice =>
        notice.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        notice.content.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'urgent': return colors.error
            case 'high': return colors.warning
            default: return colors.accent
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
                <Title style={styles.headerTitle}>College Notices</Title>
                <View style={{ width: 24 }} />
            </View>

            <View style={styles.searchContainer}>
                <Searchbar
                    placeholder="Search notices..."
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
                ) : filteredNotices.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons name="bell-off-outline" size={64} color={colors.textMuted} />
                        <Text style={styles.emptyTitle}>No Notices Found</Text>
                        <Text style={styles.emptySubtitle}>Stay tuned for important college updates.</Text>
                    </View>
                ) : (
                    filteredNotices.map((notice) => (
                        <Card
                            key={notice.id}
                            style={styles.noticeCard}
                            onPress={() => setSelectedNotice(notice)}
                        >
                            <Card.Content>
                                <View style={styles.noticeHeader}>
                                    <View style={[styles.priorityIndicator, { backgroundColor: getPriorityColor(notice.priority) }]} />
                                    <Text style={styles.noticeDate}>
                                        {new Date(notice.created_at).toLocaleDateString()}
                                    </Text>
                                </View>
                                <Title style={styles.noticeTitle}>{notice.title}</Title>
                                <Paragraph style={styles.noticeBrief} numberOfLines={2}>
                                    {notice.content}
                                </Paragraph>
                                <View style={styles.footer}>
                                    <View style={styles.priorityGroup}>
                                        <MaterialCommunityIcons
                                            name="alert-circle-outline"
                                            size={14}
                                            color={getPriorityColor(notice.priority)}
                                        />
                                        <Text style={[styles.priorityText, { color: getPriorityColor(notice.priority) }]}>
                                            {notice.priority.toUpperCase()}
                                        </Text>
                                    </View>
                                    <Text style={styles.readMore}>Tap to read more</Text>
                                </View>
                            </Card.Content>
                        </Card>
                    ))
                )}
            </ScrollView>

            {/* Notice Detail Modal */}
            <Modal
                visible={!!selectedNotice}
                transparent
                animationType="slide"
                onRequestClose={() => setSelectedNotice(null)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Title style={styles.modalTitle}>{selectedNotice?.title}</Title>
                            <IconButton
                                icon="close"
                                size={24}
                                iconColor={colors.textPrimary}
                                onPress={() => setSelectedNotice(null)}
                            />
                        </View>
                        <ScrollView style={styles.modalScroll}>
                            <View style={[styles.modalPriority, { backgroundColor: getPriorityColor(selectedNotice?.priority || 'normal') + '20' }]}>
                                <Text style={[styles.modalPriorityText, { color: getPriorityColor(selectedNotice?.priority || 'normal') }]}>
                                    {selectedNotice?.priority.toUpperCase()} PRIORITY
                                </Text>
                            </View>
                            <Text style={styles.modalDate}>
                                Posted on {selectedNotice ? new Date(selectedNotice.created_at).toLocaleDateString(undefined, { dateStyle: 'long' }) : ''}
                            </Text>
                            <Paragraph style={styles.modalFullContent}>
                                {selectedNotice?.content}
                            </Paragraph>
                        </ScrollView>
                        <Button
                            mode="contained"
                            style={styles.closeBtn}
                            onPress={() => setSelectedNotice(null)}
                            buttonColor={colors.accent}
                        >
                            Got it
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
    noticeCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.md,
        elevation: 2,
    },
    noticeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    priorityIndicator: {
        width: 40,
        height: 4,
        borderRadius: 2,
    },
    noticeDate: {
        fontSize: 12,
        color: colors.textMuted,
    },
    noticeTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
        lineHeight: 24,
    },
    noticeBrief: {
        fontSize: 14,
        color: colors.textSecondary,
        marginTop: spacing.xs,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: spacing.md,
        paddingTop: spacing.sm,
        borderTopWidth: 1,
        borderTopColor: colors.surfaceLight,
    },
    priorityGroup: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    priorityText: {
        fontSize: 10,
        fontWeight: 'bold',
        marginLeft: 4,
    },
    readMore: {
        fontSize: 12,
        color: colors.accent,
        fontWeight: '600',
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
        flex: 1,
        color: colors.textPrimary,
        fontWeight: 'bold',
    },
    modalScroll: {
        marginBottom: spacing.xl,
    },
    modalPriority: {
        alignSelf: 'flex-start',
        paddingHorizontal: spacing.md,
        paddingVertical: 4,
        borderRadius: borderRadius.sm,
        marginBottom: spacing.md,
    },
    modalPriorityText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    modalDate: {
        fontSize: 14,
        color: colors.textMuted,
        marginBottom: spacing.lg,
    },
    modalFullContent: {
        fontSize: 16,
        lineHeight: 24,
        color: colors.textSecondary,
    },
    closeBtn: {
        borderRadius: borderRadius.md,
    },
})
