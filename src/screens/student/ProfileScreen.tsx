import React, { useState } from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Platform, Alert, ActionSheetIOS } from 'react-native'
import { Text, Divider } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import * as ImagePicker from 'expo-image-picker'
import { Image } from 'react-native'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, elevation } from '../../constants/theme'

function StatTile({ icon, value, label, color, bg }: {
    icon: string; value: string; label: string; color: string; bg: string
}) {
    return (
        <View style={[styles.statTile, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={[styles.statTileIcon, { backgroundColor: bg }]}>
                <MaterialCommunityIcons name={icon as any} size={18} color={color} />
            </View>
            <Text style={styles.statTileValue} numberOfLines={1}>{value || '—'}</Text>
            <Text style={styles.statTileLabel}>{label}</Text>
        </View>
    )
}

function MenuRow({ icon, title, subtitle, onPress, color = colors.accent, dangerous = false }: {
    icon: string; title: string; subtitle?: string;
    onPress?: () => void; color?: string; dangerous?: boolean
}) {
    return (
        <TouchableOpacity onPress={onPress} activeOpacity={0.75} style={styles.menuRow}>
            <View style={[styles.menuIcon, { backgroundColor: (dangerous ? colors.error : color) + '18' }]}>
                <MaterialCommunityIcons name={icon as any} size={20} color={dangerous ? colors.error : color} />
            </View>
            <View style={styles.menuContent}>
                <Text style={[styles.menuTitle, dangerous && { color: colors.error }]}>{title}</Text>
                {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
            </View>
            {!dangerous && <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textMuted} />}
        </TouchableOpacity>
    )
}

export default function ProfileScreen() {
    const navigation = useNavigation()
    const { user, profile, signOut, isGuest } = useAuthStore()
    const [photoUri, setPhotoUri] = useState<string | null>(null)

    const getInitials = (name?: string) =>
        (name || 'U').split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)

    const handlePhotoOptions = () => {
        if (Platform.OS === 'ios') {
            ActionSheetIOS.showActionSheetWithOptions(
                {
                    options: ['Cancel', 'Take Photo', 'Choose from Gallery', 'Choose from Files'],
                    cancelButtonIndex: 0,
                },
                async (index) => {
                    if (index === 1) await openCamera()
                    if (index === 2) await openGallery()
                    if (index === 3) await openFiles()
                }
            )
        } else {
            Alert.alert('Update Profile Photo', 'Choose a source', [
                { text: 'Camera', onPress: openCamera },
                { text: 'Gallery', onPress: openGallery },
                { text: 'Files / Drive', onPress: openFiles },
                { text: 'Cancel', style: 'cancel' },
            ])
        }
    }

    const openCamera = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync()
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Camera access is required to take a photo.')
            return
        }
        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true, aspect: [1, 1], quality: 0.85,
        })
        if (!result.canceled) setPhotoUri(result.assets[0].uri)
    }

    const openGallery = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Gallery access is required.')
            return
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            allowsEditing: true, aspect: [1, 1], quality: 0.85,
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
        })
        if (!result.canceled) setPhotoUri(result.assets[0].uri)
    }

    const openFiles = async () => {
        // DocumentPicker for Drive/Files
        try {
            const DocumentPicker = require('expo-document-picker')
            const result = await DocumentPicker.getDocumentAsync({ type: 'image/*', copyToCacheDirectory: true })
            if (!result.canceled && result.assets?.[0]?.uri) {
                setPhotoUri(result.assets[0].uri)
            }
        } catch {
            Alert.alert('Not available', 'File picker is not available on this device.')
        }
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />

            {/* Hero */}
            <LinearGradient
                colors={[colors.primaryDark, colors.primary, colors.primaryLight]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.hero}
            >
                <View style={styles.bubble1} />
                <View style={styles.bubble2} />

                {/* Avatar with photo upload */}
                <TouchableOpacity onPress={handlePhotoOptions} activeOpacity={0.85} style={styles.avatarWrap}>
                    <View style={styles.avatarRing}>
                        {photoUri ? (
                            <Image source={{ uri: photoUri }} style={styles.avatarImage} />
                        ) : (
                            <View style={styles.avatarInner}>
                                <Text style={styles.avatarInitials}>{getInitials(profile?.full_name)}</Text>
                            </View>
                        )}
                    </View>
                    {/* Camera badge */}
                    <View style={styles.cameraBadge}>
                        <MaterialCommunityIcons name="camera" size={12} color="#fff" />
                    </View>
                </TouchableOpacity>

                <Text style={styles.heroName}>{profile?.full_name || 'Student'}</Text>
                <Text style={styles.heroEmail}>{user?.email}</Text>

                <View style={styles.heroTagsRow}>
                    <View style={styles.heroTag}>
                        <MaterialCommunityIcons name="school-outline" size={12} color="rgba(255,255,255,0.85)" />
                        <Text style={styles.heroTagText}>{profile?.department || 'Department'}</Text>
                    </View>
                    <View style={styles.heroTag}>
                        <MaterialCommunityIcons name="calendar-account-outline" size={12} color="rgba(255,255,255,0.85)" />
                        <Text style={styles.heroTagText}>{profile?.year || 'Year'}</Text>
                    </View>
                    <View style={[styles.heroTag, { backgroundColor: 'rgba(255,255,255,0.28)' }]}>
                        <Text style={styles.heroTagText}>{isGuest ? 'GUEST' : 'STUDENT'}</Text>
                    </View>
                </View>
            </LinearGradient>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

                {/* Stats Grid — 2x2 centered */}
                <View style={styles.statsGrid}>
                    <StatTile icon="identifier"        value={profile?.roll_number || ''}  label="Roll No."  color={colors.accent}   bg={colors.accentPale} />
                    <StatTile icon="book-education"    value={profile?.department || ''}   label="Dept."     color={colors.primary}  bg={colors.primaryPale} />
                    <StatTile icon="calendar-account"  value={profile?.year || ''}         label="Year"      color={colors.warning}  bg={colors.warningLight} />
                    <StatTile icon="home-city-outline" value={profile?.home_address || ''} label="City"      color={colors.success}  bg={colors.successLight} />
                </View>

                {/* Account */}
                <Text style={styles.sectionLabel}>Account</Text>
                <View style={styles.menuCard}>
                    <MenuRow
                        icon="account-edit-outline"
                        title="Edit Profile"
                        subtitle={isGuest ? 'Sign in to edit' : 'Update your info'}
                        onPress={() => !isGuest && navigation.navigate('EditProfile' as never)}
                        color={colors.accent}
                    />
                    <Divider style={styles.menuDivider} />
                    <MenuRow
                        icon="card-account-details-outline"
                        title="Digital ID Card"
                        subtitle="View & share your ID"
                        onPress={() => navigation.navigate('DigitalIDCard' as never)}
                        color={colors.primary}
                    />
                    <Divider style={styles.menuDivider} />
                    <MenuRow
                        icon="ticket-percent-outline"
                        title="My Applications"
                        subtitle="Concession history"
                        onPress={() => navigation.navigate('ConcessionsList' as never)}
                        color={colors.success}
                    />
                </View>

                {/* Preferences */}
                <Text style={styles.sectionLabel}>Preferences</Text>
                <View style={styles.menuCard}>
                    <MenuRow
                        icon="bell-outline"
                        title="Notifications"
                        subtitle="Manage alerts & updates"
                        color={colors.warning}
                        onPress={() => navigation.navigate('NotificationsSettings' as never)}
                    />
                    <Divider style={styles.menuDivider} />
                    <MenuRow
                        icon="palette-outline"
                        title="Appearance"
                        subtitle="Theme & display"
                        color="#9C27B0"
                        onPress={() => navigation.navigate('AppearanceScreen' as never)}
                    />
                    <Divider style={styles.menuDivider} />
                </View>

                {/* Support */}
                <Text style={styles.sectionLabel}>Support</Text>
                <View style={styles.menuCard}>
                    <MenuRow
                        icon="help-circle-outline"
                        title="Help & FAQ"
                        subtitle="Common questions"
                        color={colors.success}
                        onPress={() => navigation.navigate('FAQScreen' as never)}
                    />
                    <Divider style={styles.menuDivider} />
                    <MenuRow
                        icon="message-text-outline"
                        title="Contact Support"
                        subtitle="Reach out to us"
                        color={colors.accent}
                        onPress={() => navigation.navigate('ContactSupportScreen' as never)}
                    />
                </View>

                {/* Sign Out */}
                <TouchableOpacity onPress={() => signOut()} activeOpacity={0.88} style={styles.signOutBtn}>
                    <MaterialCommunityIcons name="logout-variant" size={20} color={colors.error} />
                    <Text style={styles.signOutText}>Sign Out</Text>
                </TouchableOpacity>

                {/* App info */}
                <View style={styles.appInfo}>
                    <View style={styles.appInfoRow}>
                        <LinearGradient
                            colors={[colors.accent, colors.primaryLight]}
                            style={styles.appInfoLogo}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                        >
                            <MaterialCommunityIcons name="school" size={14} color="#fff" />
                        </LinearGradient>
                        <Text style={styles.appInfoName}>Campus Connect</Text>
                    </View>
                    <Text style={styles.appInfoVersion}>Version 1.0.0  •  PVPPCOE & VA</Text>
                </View>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    hero: {
        paddingTop: 60, paddingBottom: 32, alignItems: 'center',
        overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    },
    bubble1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.05)', top: -60, right: -40 },
    bubble2: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.04)', bottom: -40, left: -30 },

    avatarWrap: {
        marginBottom: 14, position: 'relative',
        ...Platform.select({ default: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 12 } }),
    },
    avatarRing: { padding: 3, borderRadius: 52, borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)' },
    avatarInner: { width: 86, height: 86, borderRadius: 43, backgroundColor: 'rgba(255,255,255,0.22)', justifyContent: 'center', alignItems: 'center' },
    avatarImage: { width: 86, height: 86, borderRadius: 43 },
    avatarInitials: { fontSize: 32, fontWeight: '900', color: '#fff' },
    cameraBadge: {
        position: 'absolute', bottom: 3, right: 3,
        width: 26, height: 26, borderRadius: 13,
        backgroundColor: colors.accent, justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: '#fff',
    },

    heroName: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4, letterSpacing: -0.3 },
    heroEmail: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginBottom: 16 },

    heroTagsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center', paddingHorizontal: 20 },
    heroTag: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    heroTagText: { fontSize: 11, color: '#fff', fontWeight: '700' },

    content: { flex: 1 },
    scrollContent: { padding: spacing.lg, paddingBottom: 90 },

    // Stats grid — equal tiles, centered content
    statsGrid: {
        flexDirection: 'row', flexWrap: 'wrap',
        gap: 10, marginBottom: 26, marginTop: 4,
    },
    statTile: {
        flex: 1, minWidth: '45%',
        backgroundColor: colors.surface,
        borderRadius: 16, borderWidth: 1,
        padding: 14, alignItems: 'center',
        ...elevation.sm,
    },
    statTileIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
    statTileValue: { fontSize: 13, fontWeight: '700', color: colors.textPrimary, marginBottom: 3, textAlign: 'center' },
    statTileLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '600', textAlign: 'center' },

    sectionLabel: {
        fontSize: 11, color: colors.textMuted, fontWeight: '700',
        textTransform: 'uppercase', letterSpacing: 1.2,
        marginBottom: 10, marginTop: 4, marginLeft: 2,
    },

    menuCard: {
        backgroundColor: colors.surface, borderRadius: 18, marginBottom: 20,
        borderWidth: 1, borderColor: colors.border, overflow: 'hidden',
        ...elevation.sm,
    },
    menuRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
    menuIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
    menuContent: { flex: 1 },
    menuTitle: { fontSize: 15, fontWeight: '600', color: colors.textPrimary },
    menuSubtitle: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
    menuDivider: { backgroundColor: colors.borderLight, marginLeft: 70 },

    signOutBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: colors.errorLight, borderRadius: 18, paddingVertical: 16,
        marginBottom: 28, borderWidth: 1, borderColor: colors.error + '28', gap: 10,
    },
    signOutText: { fontSize: 15, fontWeight: '700', color: colors.error },

    appInfo: { alignItems: 'center', paddingBottom: 10 },
    appInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
    appInfoLogo: { width: 26, height: 26, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
    appInfoName: { fontSize: 14, fontWeight: '700', color: colors.textMuted },
    appInfoVersion: { fontSize: 11, color: colors.textMuted },
})