import React, { useEffect, useState } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native'
import { Text, Card, Title, Paragraph, ActivityIndicator, TextInput, Button, FAB, Chip } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { supabase } from '../../services/supabase'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'
import { Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'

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

    const runDeleteNotice = async (id: string) => {
        setLoading(true)
        try {
            const { error } = await supabase
                .from('notices')
                .delete()
                .eq('id', id)

            if (error) throw error

            Alert.alert('Success', 'Notice deleted successfully')
            fetchNotices()
        } catch (e: any) {
            console.error('Delete notice failed:', e)
            Alert.alert('Delete failed', e?.message || 'You may not have permission to delete this notice.')
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteNotice = async (id: string) => {
        if (Platform.OS === 'web') {
            const confirmed = window.confirm('Are you sure you want to delete this notice?')
            if (!confirmed) return
            await runDeleteNotice(id)
            return
        }

        Alert.alert(
            'Delete Notice',
            'Are you sure you want to delete this notice?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        runDeleteNotice(id)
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
                            <Text style={styles.headerTitle}>Manage Notices</Text>
                            <Text style={styles.headerSubtitle}>Broadcast important campus updates</Text>
                        </View>
                        <View style={styles.headerBadge}>
                            <MaterialCommunityIcons name="bell-ring" size={20} color="rgba(255,255,255,0.6)" />
                        </View>
                    </View>
                </LinearGradient>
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
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: colors.textSecondary,
        marginBottom: spacing.sm,
        marginTop: spacing.xs,
    },
    priorityRow: {
        flexDirection: 'row',
        marginBottom: spacing.lg,
        gap: spacing.sm,
    },
    chip: {
        backgroundColor: colors.surfaceLight,
        borderRadius: borderRadius.md,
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
    noticeCard: {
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
    noticeCardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: spacing.md,
    },
    noticeInfo: {
        flex: 1,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    noticeTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: colors.textPrimary,
        letterSpacing: -0.2,
    },
    priorityBadge: {
        marginLeft: spacing.sm,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: borderRadius.xs,
    },
    priorityText: {
        fontSize: 9,
        fontWeight: '800',
        color: '#fff',
        letterSpacing: 0.5,
    },
    noticeDate: {
        fontSize: 11,
        color: colors.textMuted,
        marginBottom: 6,
        fontWeight: '500',
    },
    noticeBrief: {
        fontSize: 13,
        color: colors.textSecondary,
        lineHeight: 18,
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
