import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native'
import { Text, Card, Title, Paragraph, ActivityIndicator, TextInput, Button, FAB, Chip } from 'react-native-paper'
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

export default function NoticeManagementScreen() {
    const navigation = useNavigation()
    const [notices, setNotices] = useState<Notice[]>([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)

    // New notice form state
    const [title, setTitle] = useState('')
    const [content, setContent] = useState('')
    const [priority, setPriority] = useState('normal')

    const fetchNotices = async () => {
        try {
            const { data, error } = await supabase
                .from('notices')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) {
                console.error(error)
            } else {
                setNotices(data || [])
            }
        } catch (e) {
            console.error(e)
        }
        setLoading(false)
    }

    useEffect(() => {
        fetchNotices()
    }, [])

    const handleAddNotice = async () => {
        if (!title || !content) {
            Alert.alert('Error', 'Title and content are required')
            return
        }

        setLoading(true)
        try {
            const { error } = await supabase
                .from('notices')
                .insert({
                    title,
                    content,
                    priority
                })

            if (error) throw error

            Alert.alert('Success', 'Notice posted successfully')
            setTitle('')
            setContent('')
            setPriority('normal')
            setShowAddForm(false)
            fetchNotices()
        } catch (e: any) {
            Alert.alert('Error', e.message)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteNotice = async (id: string) => {
        Alert.alert(
            'Delete Notice',
            'Are you sure you want to delete this notice?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        const { error } = await supabase
                            .from('notices')
                            .delete()
                            .eq('id', id)

                        if (!error) fetchNotices()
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
                <Title style={styles.headerTitle}>Manage Notices</Title>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                {showAddForm && (
                    <Card style={styles.formCard}>
                        <Card.Content>
                            <Title style={styles.formTitle}>Post New Notice</Title>
                            <TextInput
                                label="Notice Title"
                                value={title}
                                onChangeText={setTitle}
                                style={styles.input}
                                mode="outlined"
                                outlineColor={colors.surfaceLight}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                            />
                            <TextInput
                                label="Notice Content"
                                value={content}
                                onChangeText={setContent}
                                style={styles.input}
                                mode="outlined"
                                multiline
                                numberOfLines={4}
                                outlineColor={colors.surfaceLight}
                                activeOutlineColor={colors.accent}
                                textColor={colors.textPrimary}
                            />

                            <Text style={styles.label}>Priority Level</Text>
                            <View style={styles.priorityRow}>
                                {['normal', 'high', 'urgent'].map((p) => (
                                    <Chip
                                        key={p}
                                        selected={priority === p}
                                        onPress={() => setPriority(p)}
                                        style={[
                                            styles.chip,
                                            priority === p && { backgroundColor: colors.accent }
                                        ]}
                                        selectedColor="#fff"
                                    >
                                        {p.toUpperCase()}
                                    </Chip>
                                ))}
                            </View>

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
                                    onPress={handleAddNotice}
                                    style={styles.submitBtn}
                                    loading={loading}
                                >
                                    Post Notice
                                </Button>
                            </View>
                        </Card.Content>
                    </Card>
                )}

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Active Notices</Text>
                    <Text style={styles.sectionCount}>{notices.length} total</Text>
                </View>

                {loading && notices.length === 0 ? (
                    <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />
                ) : notices.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons name="bell-off-outline" size={64} color={colors.textMuted} />
                        <Text style={styles.emptyTitle}>No Notices</Text>
                        <Text style={styles.emptySubtitle}>Tap + to post a new notice</Text>
                    </View>
                ) : (
                    notices.map((notice) => (
                        <Card key={notice.id} style={styles.noticeCard}>
                            <Card.Content style={styles.noticeCardContent}>
                                <View style={styles.noticeInfo}>
                                    <View style={styles.titleRow}>
                                        <Text style={styles.noticeTitle}>{notice.title}</Text>
                                        {notice.priority !== 'normal' && (
                                            <View style={[
                                                styles.priorityBadge,
                                                { backgroundColor: notice.priority === 'urgent' ? colors.error : colors.warning }
                                            ]}>
                                                <Text style={styles.priorityText}>{notice.priority.toUpperCase()}</Text>
                                            </View>
                                        )}
                                    </View>
                                    <Text style={styles.noticeDate}>
                                        {new Date(notice.created_at).toLocaleDateString()}
                                    </Text>
                                    <Text style={styles.noticeBrief} numberOfLines={2}>{notice.content}</Text>
                                </View>
                                <TouchableOpacity
                                    onPress={() => handleDeleteNotice(notice.id)}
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
    label: {
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: spacing.sm,
        marginTop: spacing.xs,
    },
    priorityRow: {
        flexDirection: 'row',
        marginBottom: spacing.lg,
    },
    chip: {
        marginRight: spacing.sm,
        backgroundColor: colors.surfaceLight,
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
    noticeCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
        marginBottom: spacing.sm,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    noticeCardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    noticeInfo: {
        flex: 1,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    noticeTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    priorityBadge: {
        marginLeft: spacing.sm,
        paddingHorizontal: spacing.xs,
        paddingVertical: 1,
        borderRadius: 4,
    },
    priorityText: {
        fontSize: 8,
        fontWeight: 'bold',
        color: '#fff',
    },
    noticeDate: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: 2,
    },
    noticeBrief: {
        fontSize: 13,
        color: colors.textSecondary,
        marginTop: 4,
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
