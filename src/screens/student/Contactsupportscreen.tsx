import React, { useState } from 'react'
import {
    View, StyleSheet, ScrollView, TouchableOpacity,
    StatusBar, TextInput, Alert, Linking, KeyboardAvoidingView, Platform,
} from 'react-native'
import { Text } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { colors, spacing, elevation } from '../../constants/theme'

const CATEGORIES = [
    { label: 'Concession Issue', icon: 'ticket-percent-outline' },
    { label: 'Profile Problem', icon: 'account-alert-outline' },
    { label: 'App Bug', icon: 'bug-outline' },
    { label: 'ID Card Issue', icon: 'card-bulleted-off-outline' },
    { label: 'Other', icon: 'dots-horizontal-circle-outline' },
]

const QUICK_CONTACTS = [
    { icon: 'email-outline', label: 'Email Us', sub: 'support@pvppcoe.ac.in', action: () => Linking.openURL('mailto:support@pvppcoe.ac.in') },
    { icon: 'phone-outline', label: 'Call Helpdesk', sub: '+91 22 4243 3000', action: () => Linking.openURL('tel:+912242433000') },
    { icon: 'whatsapp', label: 'WhatsApp', sub: 'Chat with support', action: () => Linking.openURL('https://wa.me/919999999999') },
]

export default function ContactSupportScreen() {
    const navigation = useNavigation()
    const [selectedCategory, setSelectedCategory] = useState('')
    const [subject, setSubject] = useState('')
    const [message, setMessage] = useState('')
    const [sending, setSending] = useState(false)

    const canSubmit = selectedCategory && subject.trim().length > 3 && message.trim().length > 10

    const handleSubmit = async () => {
        if (!canSubmit) return
        setSending(true)
        // Simulate API call
        await new Promise(r => setTimeout(r, 1500))
        setSending(false)
        Alert.alert(
            '✅ Ticket Submitted',
            'Your support request has been received. We will get back to you within 24–48 hours.',
            [{ text: 'Done', onPress: () => navigation.goBack() }]
        )
    }

    return (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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
                            <MaterialCommunityIcons name="headset" size={26} color="#fff" />
                        </View>
                        <Text style={styles.headerTitle}>Contact Support</Text>
                        <Text style={styles.headerSub}>We're here to help you</Text>
                    </View>
                </LinearGradient>

                <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

                    {/* Quick contact pills */}
                    <Text style={styles.sectionLabel}>Quick Contact</Text>
                    <View style={styles.quickRow}>
                        {QUICK_CONTACTS.map((c, i) => (
                            <TouchableOpacity key={i} onPress={c.action} activeOpacity={0.8} style={styles.quickCard}>
                                <View style={[styles.quickIcon, { backgroundColor: colors.accent + '15' }]}>
                                    <MaterialCommunityIcons name={c.icon as any} size={20} color={colors.accent} />
                                </View>
                                <Text style={styles.quickLabel}>{c.label}</Text>
                                <Text style={styles.quickSub}>{c.sub}</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Divider */}
                    <View style={styles.orRow}>
                        <View style={styles.orLine} />
                        <Text style={styles.orText}>or send a ticket</Text>
                        <View style={styles.orLine} />
                    </View>

                    {/* Category */}
                    <Text style={styles.sectionLabel}>Issue Category</Text>
                    <View style={styles.categoriesWrap}>
                        {CATEGORIES.map((cat, i) => {
                            const active = selectedCategory === cat.label
                            return (
                                <TouchableOpacity
                                    key={i}
                                    onPress={() => setSelectedCategory(cat.label)}
                                    activeOpacity={0.8}
                                    style={[styles.catChip, active && styles.catChipActive]}
                                >
                                    <MaterialCommunityIcons
                                        name={cat.icon as any}
                                        size={15}
                                        color={active ? '#fff' : colors.textMuted}
                                    />
                                    <Text style={[styles.catChipText, active && styles.catChipTextActive]}>
                                        {cat.label}
                                    </Text>
                                </TouchableOpacity>
                            )
                        })}
                    </View>

                    {/* Subject */}
                    <Text style={styles.sectionLabel}>Subject</Text>
                    <View style={styles.inputWrap}>
                        <TextInput
                            style={styles.input}
                            placeholder="Brief description of your issue"
                            placeholderTextColor={colors.textMuted}
                            value={subject}
                            onChangeText={setSubject}
                            maxLength={80}
                        />
                    </View>

                    {/* Message */}
                    <Text style={styles.sectionLabel}>Message</Text>
                    <View style={[styles.inputWrap, styles.textAreaWrap]}>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Describe your issue in detail. Include any error messages, steps to reproduce, and what you expected to happen."
                            placeholderTextColor={colors.textMuted}
                            value={message}
                            onChangeText={setMessage}
                            multiline
                            numberOfLines={5}
                            textAlignVertical="top"
                            maxLength={1000}
                        />
                        <Text style={styles.charCount}>{message.length}/1000</Text>
                    </View>

                    {/* Response time note */}
                    <View style={styles.noteCard}>
                        <MaterialCommunityIcons name="clock-outline" size={16} color={colors.warning} />
                        <Text style={styles.noteText}>Typical response time: 24–48 hours on working days</Text>
                    </View>

                    {/* Submit */}
                    <TouchableOpacity
                        onPress={handleSubmit}
                        activeOpacity={canSubmit ? 0.85 : 1}
                        disabled={!canSubmit || sending}
                        style={[styles.submitBtn, !canSubmit && styles.submitBtnDisabled]}
                    >
                        <LinearGradient
                            colors={canSubmit ? [colors.accent, colors.primaryLight] : [colors.border, colors.borderLight]}
                            style={styles.submitGrad}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                        >
                            <MaterialCommunityIcons
                                name={sending ? 'loading' : 'send'}
                                size={18}
                                color={canSubmit ? '#fff' : colors.textMuted}
                            />
                            <Text style={[styles.submitText, !canSubmit && { color: colors.textMuted }]}>
                                {sending ? 'Submitting…' : 'Submit Ticket'}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>

                </ScrollView>
            </View>
        </KeyboardAvoidingView>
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
        width: 56, height: 56, borderRadius: 18,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center', alignItems: 'center', marginBottom: 12,
    },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
    headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4 },

    scroll: { flex: 1 },
    scrollContent: { padding: spacing.lg, paddingBottom: 80 },

    sectionLabel: {
        fontSize: 11, color: colors.textMuted, fontWeight: '700',
        textTransform: 'uppercase', letterSpacing: 1.2,
        marginBottom: 12, marginTop: 20, marginLeft: 2,
    },

    quickRow: { flexDirection: 'row', gap: 10 },
    quickCard: {
        flex: 1, backgroundColor: colors.surface, borderRadius: 16,
        borderWidth: 1, borderColor: colors.border, padding: 14,
        alignItems: 'center', ...elevation.sm,
    },
    quickIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
    quickLabel: { fontSize: 12, fontWeight: '700', color: colors.textPrimary, textAlign: 'center', marginBottom: 2 },
    quickSub: { fontSize: 10, color: colors.textMuted, textAlign: 'center' },

    orRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 20 },
    orLine: { flex: 1, height: 1, backgroundColor: colors.borderLight },
    orText: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },

    categoriesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    catChip: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
        paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20,
        backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
    },
    catChipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
    catChipText: { fontSize: 13, fontWeight: '600', color: colors.textMuted },
    catChipTextActive: { color: '#fff' },

    inputWrap: {
        backgroundColor: colors.surface, borderRadius: 14,
        borderWidth: 1, borderColor: colors.border, ...elevation.sm,
    },
    input: { paddingHorizontal: 16, paddingVertical: 14, fontSize: 14, color: colors.textPrimary },
    textAreaWrap: { position: 'relative' },
    textArea: { minHeight: 130, paddingTop: 14 },
    charCount: { fontSize: 11, color: colors.textMuted, textAlign: 'right', paddingRight: 14, paddingBottom: 10 },

    noteCard: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: colors.warningLight + '60', borderRadius: 12,
        padding: 14, marginTop: 20,
        borderWidth: 1, borderColor: colors.warning + '40',
    },
    noteText: { fontSize: 13, color: colors.textMuted, flex: 1 },

    submitBtn: { borderRadius: 16, overflow: 'hidden', marginTop: 20 },
    submitBtnDisabled: { opacity: 0.6 },
    submitGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 16 },
    submitText: { fontSize: 15, fontWeight: '700', color: '#fff' },
})