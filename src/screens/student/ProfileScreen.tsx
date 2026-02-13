import React from 'react'
import { View, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Dimensions, Image, Platform } from 'react-native'
import { Text, List, Divider, Button } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, borderRadius } from '../../constants/theme'

const { width } = Dimensions.get('window')

function SettingsItem({ icon, title, subtitle, onPress }: { icon: string, title: string, subtitle?: string, onPress?: () => void }) {
    return (
        <TouchableOpacity onPress={onPress} style={styles.settingsItem}>
            <View style={styles.settingsIcon}>
                <MaterialCommunityIcons name={icon as any} size={22} color={colors.accent} />
            </View>
            <View style={styles.settingsContent}>
                <Text style={styles.settingsTitle}>{title}</Text>
                {subtitle && <Text style={styles.settingsSubtitle}>{subtitle}</Text>}
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
        </TouchableOpacity>
    )
}

export default function ProfileScreen() {
    const navigation = useNavigation()
    const { user, profile, signOut, isGuest } = useAuthStore()

    const getInitials = (name?: string) => {
        if (!name) return 'U'
        return name.split(' ').map((n) => n[0]).join('').toUpperCase().substring(0, 2)
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Profile Header */}
            <View style={styles.header}>
                <View style={styles.profileSection}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{getInitials(profile?.full_name)}</Text>
                    </View>
                    <Text style={styles.userName}>{profile?.full_name || 'Student'}</Text>
                    <Text style={styles.userEmail}>{user?.email}</Text>
                    <View style={styles.roleBadge}>
                        <Text style={styles.roleText}>{profile?.role?.toUpperCase() || 'STUDENT'}</Text>
                    </View>
                </View>
            </View>

            <ScrollView style={styles.content} contentContainerStyle={styles.scrollContent}>
                {/* Info Cards */}
                <View style={[styles.infoGrid, { flexWrap: 'wrap' }]}>
                    <View style={styles.infoCard}>
                        <MaterialCommunityIcons name="identifier" size={20} color={colors.accent} />
                        <Text style={styles.infoLabel}>ID Number</Text>
                        <Text style={styles.infoValue}>{profile?.roll_number || 'N/A'}</Text>
                    </View>
                    <View style={styles.infoCard}>
                        <MaterialCommunityIcons name="school" size={20} color={colors.success} />
                        <Text style={styles.infoLabel}>Department</Text>
                        <Text style={styles.infoValue} numberOfLines={1}>{profile?.department || 'N/A'}</Text>
                    </View>
                    <View style={styles.infoCard}>
                        <MaterialCommunityIcons name="calendar-clock" size={20} color={colors.warning} />
                        <Text style={styles.infoLabel}>Year</Text>
                        <Text style={styles.infoValue}>{profile?.year || 'N/A'}</Text>
                    </View>
                    <View style={styles.infoCard}>
                        <MaterialCommunityIcons name="home-city" size={20} color={colors.primaryLight} />
                        <Text style={styles.infoLabel}>Home</Text>
                        <Text style={styles.infoValue} numberOfLines={1}>{profile?.home_address || 'N/A'}</Text>
                    </View>
                </View>

                {/* Settings Section */}
                <Text style={styles.sectionTitle}>Settings</Text>
                <View style={styles.settingsCard}>
                    <SettingsItem
                        icon="account-edit"
                        title="Edit Profile"
                        subtitle={isGuest ? "Sign in to edit your profile" : "Update your information"}
                        onPress={() => !isGuest && navigation.navigate('EditProfile' as never)}
                    />
                    <Divider style={styles.divider} />
                    <SettingsItem icon="bell-outline" title="Notifications" subtitle="Manage alerts" />
                    <Divider style={styles.divider} />
                    <SettingsItem icon="shield-lock" title="Privacy" subtitle="Account security" />
                    <Divider style={styles.divider} />
                    <SettingsItem icon="help-circle" title="Help & Support" subtitle="FAQ and contact" />
                </View>

                {/* Logout Button */}
                <TouchableOpacity style={styles.logoutButton} onPress={() => signOut()}>
                    <MaterialCommunityIcons name="logout" size={22} color={colors.error} />
                    <Text style={styles.logoutText}>Sign Out</Text>
                </TouchableOpacity>

                <Text style={styles.version}>Campus Connect v1.0.0</Text>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        paddingTop: 60,
        paddingBottom: spacing.xl,
        borderBottomLeftRadius: borderRadius.xl,
        borderBottomRightRadius: borderRadius.xl,
        backgroundColor: colors.primaryDark,
    },
    profileSection: {
        alignItems: 'center',
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.md,
        backgroundColor: colors.accent,
        ...Platform.select({
            web: {
                boxShadow: '0 8px 16px rgba(233, 69, 96, 0.4)',
            },
            default: {
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.4,
                shadowRadius: 16,
                elevation: 10,
            }
        })
    },
    avatarText: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fff',
    },
    userName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    userEmail: {
        fontSize: 14,
        color: colors.textSecondary,
        marginBottom: spacing.md,
    },
    roleBadge: {
        backgroundColor: 'rgba(233, 69, 96, 0.2)',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
    },
    roleText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: colors.accent,
    },
    content: {
        flex: 1,
    },
    scrollContent: {
        padding: spacing.lg,
        paddingBottom: 100,
    },
    infoGrid: {
        flexDirection: 'row',
        marginBottom: spacing.lg,
        marginHorizontal: -spacing.xs,
    },
    infoCard: {
        flex: 1,
        backgroundColor: colors.surface,
        margin: spacing.xs,
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        alignItems: 'center',
    },
    infoLabel: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: spacing.sm,
    },
    infoValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginTop: spacing.xs,
        textAlign: 'center',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.md,
    },
    settingsCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
    },
    settingsItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
    },
    settingsIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.md,
    },
    settingsContent: {
        flex: 1,
    },
    settingsTitle: {
        fontSize: 16,
        color: colors.textPrimary,
    },
    settingsSubtitle: {
        fontSize: 12,
        color: colors.textMuted,
        marginTop: 2,
    },
    divider: {
        backgroundColor: colors.surfaceLight,
        marginLeft: 56,
    },
    logoutButton: {
        marginTop: spacing.xl,
        borderRadius: borderRadius.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: spacing.md,
        borderWidth: 1,
        borderColor: 'rgba(255,23,68,0.3)',
        backgroundColor: 'rgba(255,23,68,0.1)',
    },
    logoutText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: colors.error,
        marginLeft: spacing.sm,
    },
    version: {
        textAlign: 'center',
        fontSize: 12,
        color: colors.textMuted,
        marginTop: spacing.xl,
    },
})
