import React, { useState } from 'react'
import {
    View, StyleSheet, ScrollView, TouchableOpacity,
    StatusBar, LayoutAnimation, Platform, UIManager, TextInput,
} from 'react-native'
import { Text } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { colors, spacing, elevation } from '../../constants/theme'

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true)
}

const FAQ_DATA = [
    {
        category: 'Account & Profile',
        icon: 'account-circle-outline',
        color: colors.accent,
        items: [
            {
                q: 'How do I update my profile information?',
                a: 'Go to Profile → Edit Profile. You can update your name, department, year, and home address. Changes are saved to your account instantly.',
            },
            {
                q: 'Can I change my email address?',
                a: 'Your email is linked to your institutional account. To change it, please contact your system administrator or raise a support ticket.',
            },
            {
                q: 'How do I add or change my profile photo?',
                a: 'Tap the camera icon on your avatar in the Profile screen. You can take a new photo, pick from your gallery, or select from your files/Drive.',
            },
        ],
    },
    {
        category: 'Concession & ID Card',
        icon: 'ticket-percent-outline',
        color: colors.success,
        items: [
            {
                q: 'How do I apply for a railway concession?',
                a: 'Navigate to the Concessions section from the home screen. Fill in the required travel details, attach supporting documents, and submit. You will be notified once approved.',
            },
            {
                q: 'How long does concession approval take?',
                a: 'Typically 2–3 working days. You can track the status under Profile → My Applications.',
            },
            {
                q: 'What is the Digital ID Card used for?',
                a: 'Your Digital ID Card serves as a verified campus identity document. You can show it for library access, lab entries, and other on-campus activities.',
            },
            {
                q: 'Can I share my Digital ID Card?',
                a: 'Yes, you can share a PDF or QR-code version from the Digital ID Card screen. Sharing is limited to authorised personnel only.',
            },
        ],
    },
    {
        category: 'App & Technical',
        icon: 'cellphone-cog',
        color: colors.primary,
        items: [
            {
                q: 'The app is running slowly. What should I do?',
                a: 'Try force-closing and reopening the app. If the issue persists, clear the app cache from your device settings or reinstall the app.',
            },
            {
                q: 'I forgot my password. How do I reset it?',
                a: 'On the login screen, tap "Forgot Password?" and enter your institutional email. A reset link will be sent to your inbox.',
            },
            {
                q: 'Are my data and documents secure?',
                a: 'Yes. All data is encrypted in transit and at rest. We follow institutional data-privacy policies and never share personal information with third parties.',
            },
        ],
    },
    {
        category: 'Notifications',
        icon: 'bell-outline',
        color: colors.warning,
        items: [
            {
                q: 'How do I manage notification preferences?',
                a: 'Go to Profile → Notifications. You can toggle individual alert types such as concession updates, announcements, and deadlines.',
            },
            {
                q: 'I am not receiving any notifications. Why?',
                a: 'Check that notifications are enabled for Campus Connect in your device Settings. Also verify that alerts are turned on inside the app.',
            },
        ],
    },
]

function FAQItem({ question, answer }: { question: string; answer: string }) {
    const [open, setOpen] = useState(false)

    const toggle = () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
        setOpen(v => !v)
    }

    return (
        <TouchableOpacity activeOpacity={0.85} onPress={toggle} style={styles.faqItem}>
            <View style={styles.faqHeader}>
                <Text style={styles.faqQuestion}>{question}</Text>
                <MaterialCommunityIcons
                    name={open ? 'chevron-up' : 'chevron-down'}
                    size={20} color={colors.textMuted}
                    style={{ marginLeft: 8 }}
                />
            </View>
            {open && (
                <Text style={styles.faqAnswer}>{answer}</Text>
            )}
        </TouchableOpacity>
    )
}

export default function FAQScreen() {
    const navigation = useNavigation()
    const [search, setSearch] = useState('')

    const filtered = FAQ_DATA.map(cat => ({
        ...cat,
        items: cat.items.filter(
            item =>
                item.q.toLowerCase().includes(search.toLowerCase()) ||
                item.a.toLowerCase().includes(search.toLowerCase())
        ),
    })).filter(cat => cat.items.length > 0)

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />

            {/* Header */}
            <LinearGradient
                colors={[colors.primaryDark, colors.primary]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <View style={styles.headerIconWrap}>
                        <MaterialCommunityIcons name="help-circle-outline" size={24} color="#fff" />
                    </View>
                    <Text style={styles.headerTitle}>Help & FAQ</Text>
                    <Text style={styles.headerSub}>Find answers to common questions</Text>
                </View>
            </LinearGradient>

            {/* Search */}
            <View style={styles.searchWrap}>
                <View style={styles.searchBox}>
                    <MaterialCommunityIcons name="magnify" size={20} color={colors.textMuted} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search questions..."
                        placeholderTextColor={colors.textMuted}
                        value={search}
                        onChangeText={setSearch}
                    />
                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch('')}>
                            <MaterialCommunityIcons name="close-circle" size={18} color={colors.textMuted} />
                        </TouchableOpacity>
                    )}
                </View>
            </View>

            <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {filtered.length === 0 ? (
                    <View style={styles.emptyState}>
                        <MaterialCommunityIcons name="magnify-close" size={48} color={colors.textMuted} />
                        <Text style={styles.emptyText}>No results found</Text>
                        <Text style={styles.emptySubText}>Try a different keyword</Text>
                    </View>
                ) : filtered.map((cat, ci) => (
                    <View key={ci} style={styles.category}>
                        {/* Category Header */}
                        <View style={styles.catHeader}>
                            <View style={[styles.catIconWrap, { backgroundColor: cat.color + '18' }]}>
                                <MaterialCommunityIcons name={cat.icon as any} size={16} color={cat.color} />
                            </View>
                            <Text style={[styles.catTitle, { color: cat.color }]}>{cat.category}</Text>
                        </View>

                        {/* FAQ Items */}
                        <View style={styles.faqCard}>
                            {cat.items.map((item, ii) => (
                                <View key={ii}>
                                    <FAQItem question={item.q} answer={item.a} />
                                    {ii < cat.items.length - 1 && <View style={styles.itemDivider} />}
                                </View>
                            ))}
                        </View>
                    </View>
                ))}

                {/* Still need help? */}
                <View style={styles.helpCard}>
                    <MaterialCommunityIcons name="headset" size={28} color={colors.accent} />
                    <Text style={styles.helpTitle}>Still need help?</Text>
                    <Text style={styles.helpSub}>Our support team is ready to assist you</Text>
                    <TouchableOpacity
                        style={styles.helpBtn}
                        activeOpacity={0.85}
                        onPress={() => navigation.navigate('ContactSupportScreen' as never)}
                    >
                        <LinearGradient
                            colors={[colors.accent, colors.primaryLight]}
                            style={styles.helpBtnGrad}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        >
                            <Text style={styles.helpBtnText}>Contact Support</Text>
                            <MaterialCommunityIcons name="arrow-right" size={16} color="#fff" />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    header: {
        paddingTop: 52, paddingBottom: 28, paddingHorizontal: spacing.lg,
        alignItems: 'center',
    },
    backBtn: {
        position: 'absolute', top: 52, left: spacing.lg,
        width: 38, height: 38, borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.15)',
        justifyContent: 'center', alignItems: 'center',
    },
    headerCenter: { alignItems: 'center' },
    headerIconWrap: {
        width: 52, height: 52, borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center', alignItems: 'center', marginBottom: 12,
    },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
    headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4 },

    searchWrap: { paddingHorizontal: spacing.lg, paddingTop: 20, paddingBottom: 8 },
    searchBox: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: colors.surface, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12,
        borderWidth: 1, borderColor: colors.border, ...elevation.sm,
    },
    searchInput: { flex: 1, fontSize: 14, color: colors.textPrimary, paddingVertical: 0 },

    scroll: { flex: 1 },
    scrollContent: { padding: spacing.lg, paddingTop: 8, paddingBottom: 80 },

    category: { marginBottom: 22 },
    catHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
    catIconWrap: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    catTitle: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },

    faqCard: {
        backgroundColor: colors.surface, borderRadius: 18,
        borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
        ...elevation.sm,
    },
    faqItem: { padding: 16 },
    faqHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
    faqQuestion: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.textPrimary, lineHeight: 20 },
    faqAnswer: { fontSize: 13, color: colors.textMuted, lineHeight: 20, marginTop: 10 },
    itemDivider: { height: 1, backgroundColor: colors.borderLight, marginHorizontal: 16 },

    emptyState: { alignItems: 'center', paddingVertical: 60 },
    emptyText: { fontSize: 17, fontWeight: '700', color: colors.textPrimary, marginTop: 16 },
    emptySubText: { fontSize: 13, color: colors.textMuted, marginTop: 6 },

    helpCard: {
        backgroundColor: colors.surface, borderRadius: 20,
        borderWidth: 1, borderColor: colors.border,
        padding: 24, alignItems: 'center', marginTop: 8, ...elevation.sm,
    },
    helpTitle: { fontSize: 17, fontWeight: '800', color: colors.textPrimary, marginTop: 12, marginBottom: 6 },
    helpSub: { fontSize: 13, color: colors.textMuted, textAlign: 'center', marginBottom: 18 },
    helpBtn: { borderRadius: 14, overflow: 'hidden', width: '100%' },
    helpBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14 },
    helpBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
})