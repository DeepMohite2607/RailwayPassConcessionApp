import React from 'react'
import { View, StyleSheet, TouchableOpacity, StatusBar, Dimensions, Image, Platform, ScrollView } from 'react-native'
import { Text } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import { useNavigation } from '@react-navigation/native'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, elevation } from '../../constants/theme'

const { width } = Dimensions.get('window')
const CARD_WIDTH = width - 48

function InfoRow({ icon, label, value, color = colors.accent }: { icon: string; label: string; value: string; color?: string }) {
    return (
        <View style={styles.infoRow}>
            <View style={[styles.infoIconBg, { backgroundColor: color + '18' }]}>
                <MaterialCommunityIcons name={icon as any} size={14} color={color} />
            </View>
            <View style={styles.infoText}>
                <Text style={styles.infoLabel}>{label}</Text>
                <Text style={styles.infoValue} numberOfLines={2}>{value || '—'}</Text>
            </View>
        </View>
    )
}

export default function DigitalIDCard() {
    const navigation = useNavigation()
    const { profile, user } = useAuthStore()

    const getInitials = (name: string) =>
        name.split(' ').map(w => w.charAt(0).toUpperCase()).join('').slice(0, 2)

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primaryDark} />

            <LinearGradient
                colors={[colors.primaryDark, colors.primary, colors.primaryLight]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <MaterialCommunityIcons name="arrow-left" size={22} color="#fff" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Digital ID Card</Text>
                    <Text style={styles.headerSub}>PVPPCOE & VA — Student Identity</Text>
                </View>
                <View style={{ width: 40 }} />
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* ID Card */}
                <View style={styles.cardShadowWrap}>
                    <View style={styles.idCard}>
                        {/* Header Band */}
                        <LinearGradient
                            colors={[colors.primaryDark, colors.primary]}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                            style={styles.cardHeaderBand}
                        >
                            <View style={styles.decorCircle1} />
                            <View style={styles.decorCircle2} />
                            <View style={styles.cardHeaderInner}>
                                <View style={styles.logoCircle}>
                                    <Image
                                        source={{ uri: 'https://pvppcoe.ac.in/wp-content/uploads/2021/08/cropped-PVPPCOE-Logo-1.png' }}
                                        style={styles.logoImage}
                                        resizeMode="contain"
                                    />
                                </View>
                                <View style={styles.collegeTextCol}>
                                    <Text style={styles.collegeName}>PVPPCOE & VA</Text>
                                    <Text style={styles.collegeSubtitle}>
                                        Padmabhushan Vasantdada Patil Pratishthan{'\n'}College of Engineering & Visual Arts
                                    </Text>
                                </View>
                            </View>
                        </LinearGradient>

                        {/* Accent stripe */}
                        <View style={styles.accentStripe} />

                        {/* Label */}
                        <View style={styles.idLabelRow}>
                            <View style={styles.idLabelLine} />
                            <Text style={styles.idLabelText}>STUDENT IDENTITY CARD</Text>
                            <View style={styles.idLabelLine} />
                        </View>

                        {/* Body */}
                        <View style={styles.cardBody}>
                            <View style={styles.photoCol}>
                                <LinearGradient
                                    colors={[colors.accent, colors.primaryLight]}
                                    style={styles.photoBorder}
                                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                                >
                                    <View style={styles.photoInner}>
                                        <Text style={styles.photoInitials}>
                                            {getInitials(profile?.full_name || 'ST')}
                                        </Text>
                                    </View>
                                </LinearGradient>
                                <View style={styles.yearBadge}>
                                    <Text style={styles.yearBadgeText}>{profile?.year || 'FY'}</Text>
                                </View>
                            </View>

                            <View style={styles.infoCol}>
                                <Text style={styles.studentName}>{profile?.full_name || 'Student Name'}</Text>
                                <Text style={styles.deptText}>{profile?.department || 'Department'}</Text>
                                <View style={styles.infoDivider} />
                                <View style={styles.infoChipRow}>
                                    <View style={styles.infoChip}>
                                        <MaterialCommunityIcons name="identifier" size={12} color={colors.accent} />
                                        <Text style={styles.infoChipText}>{profile?.roll_number || 'N/A'}</Text>
                                    </View>
                                </View>
                                <Text style={styles.emailSmall} numberOfLines={1}>{user?.email}</Text>
                            </View>
                        </View>

                        {profile?.home_address && (
                            <View style={styles.addressRow}>
                                <MaterialCommunityIcons name="home-city-outline" size={13} color={colors.textMuted} />
                                <Text style={styles.addressText} numberOfLines={1}>{profile.home_address}</Text>
                            </View>
                        )}

                        {/* Footer */}
                        <LinearGradient
                            colors={[colors.primaryDark, colors.primary]}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                            style={styles.cardFooter}
                        >
                            <View>
                                <Text style={styles.footerLabel}>VALIDITY</Text>
                                <Text style={styles.footerValue}>2024 – 2025</Text>
                            </View>
                            <View style={styles.qrWrap}>
                                <MaterialCommunityIcons name="qrcode" size={42} color="#fff" />
                            </View>
                            <View style={{ alignItems: 'flex-end' }}>
                                <Text style={styles.footerLabel}>ID</Text>
                                <Text style={styles.footerValue}>{user?.id?.substring(0, 8).toUpperCase() || 'N/A'}</Text>
                            </View>
                        </LinearGradient>
                    </View>
                </View>

                {/* Details Section */}
                <Text style={styles.detailsHeading}>Profile Details</Text>
                <View style={styles.detailsCard}>
                    <InfoRow icon="account-outline"          label="Full Name"   value={profile?.full_name || ''} color={colors.accent} />
                    <View style={styles.detailDivider} />
                    <InfoRow icon="identifier"               label="Roll No."    value={profile?.roll_number || ''} color={colors.primary} />
                    <View style={styles.detailDivider} />
                    <InfoRow icon="book-education-outline"   label="Department"  value={profile?.department || ''} color={colors.success} />
                    <View style={styles.detailDivider} />
                    <InfoRow icon="calendar-account-outline" label="Year"        value={profile?.year || ''} color={colors.warning} />
                    <View style={styles.detailDivider} />
                    <InfoRow icon="email-outline"            label="Email"       value={user?.email || ''} color="#9C27B0" />
                    <View style={styles.detailDivider} />
                    <InfoRow icon="home-city-outline"        label="Address"     value={profile?.home_address || ''} color="#FF7043" />
                </View>

                <View style={styles.notice}>
                    <MaterialCommunityIcons name="shield-check-outline" size={18} color={colors.success} />
                    <Text style={styles.noticeText}>
                        This digital ID is valid for campus verification. Present this screen when required.
                    </Text>
                </View>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },

    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        paddingTop: 54, paddingHorizontal: spacing.lg, paddingBottom: 20,
        borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    },
    backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
    headerCenter: { alignItems: 'center' },
    headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
    headerSub: { fontSize: 11, color: 'rgba(255,255,255,0.55)', marginTop: 3 },

    scrollContent: { padding: 24, paddingBottom: 60 },

    cardShadowWrap: {
        borderRadius: 24, marginBottom: 28,
        ...Platform.select({
            web: { boxShadow: '0 12px 40px rgba(44,62,158,0.2)' },
            default: { shadowColor: colors.primaryDark, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.2, shadowRadius: 28, elevation: 16 },
        }),
    },
    idCard: {
        width: CARD_WIDTH, backgroundColor: '#fff',
        borderRadius: 24, overflow: 'hidden',
        borderWidth: 1, borderColor: colors.border,
    },

    cardHeaderBand: { paddingVertical: 16, paddingHorizontal: 18, overflow: 'hidden' },
    cardHeaderInner: { flexDirection: 'row', alignItems: 'center', zIndex: 2 },
    decorCircle1: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: 'rgba(255,255,255,0.07)', right: -30, top: -40 },
    decorCircle2: { position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.05)', right: 50, bottom: -30 },

    logoCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff', marginRight: 12, justifyContent: 'center', alignItems: 'center' },
    logoImage: { width: 46, height: 46, borderRadius: 23 },
    collegeTextCol: { flex: 1 },
    collegeName: { fontSize: 17, fontWeight: '900', color: '#fff', letterSpacing: 0.3 },
    collegeSubtitle: { fontSize: 9.5, color: 'rgba(255,255,255,0.75)', lineHeight: 14, marginTop: 2 },

    accentStripe: { height: 4, backgroundColor: colors.accent },

    idLabelRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 18, marginVertical: 12 },
    idLabelLine: { flex: 1, height: 1, backgroundColor: colors.border },
    idLabelText: { fontSize: 9.5, color: colors.textMuted, fontWeight: '800', letterSpacing: 1.5, marginHorizontal: 10 },

    cardBody: { flexDirection: 'row', paddingHorizontal: 18, paddingBottom: 16 },
    photoCol: { marginRight: 16, alignItems: 'center' },
    photoBorder: { padding: 3, borderRadius: 16, marginBottom: 8 },
    photoInner: { width: 84, height: 100, borderRadius: 13, backgroundColor: colors.accentPale, justifyContent: 'center', alignItems: 'center' },
    photoInitials: { fontSize: 32, fontWeight: '900', color: colors.accent },
    yearBadge: { backgroundColor: colors.accent, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
    yearBadgeText: { fontSize: 11, fontWeight: '800', color: '#fff' },

    infoCol: { flex: 1, justifyContent: 'center' },
    studentName: { fontSize: 17, fontWeight: '800', color: colors.textPrimary, marginBottom: 3 },
    deptText: { fontSize: 12, color: colors.textMuted, marginBottom: 10 },
    infoDivider: { height: 1, backgroundColor: colors.border, marginBottom: 10 },
    infoChipRow: { marginBottom: 8 },
    infoChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.accentPale, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start' },
    infoChipText: { fontSize: 11, fontWeight: '700', color: colors.accent },
    emailSmall: { fontSize: 11, color: colors.textMuted },

    addressRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingBottom: 14 },
    addressText: { fontSize: 11, color: colors.textMuted, marginLeft: 6, flex: 1 },

    cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 14 },
    footerLabel: { fontSize: 9, color: 'rgba(255,255,255,0.5)', fontWeight: '700', letterSpacing: 1 },
    footerValue: { fontSize: 12, color: '#fff', fontWeight: '700', marginTop: 2 },
    qrWrap: { backgroundColor: 'rgba(255,255,255,0.1)', padding: 6, borderRadius: 12 },

    detailsHeading: { fontSize: 16, fontWeight: '800', color: colors.textPrimary, marginBottom: 12 },
    detailsCard: {
        backgroundColor: colors.surface, borderRadius: 18, padding: 6,
        borderWidth: 1, borderColor: colors.border, marginBottom: 18,
        ...elevation.sm,
    },
    infoRow: { flexDirection: 'row', alignItems: 'center', padding: 10 },
    infoIconBg: { width: 30, height: 30, borderRadius: 9, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    infoText: { flex: 1 },
    infoLabel: { fontSize: 10, color: colors.textMuted, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
    infoValue: { fontSize: 14, color: colors.textPrimary, fontWeight: '600', marginTop: 2 },
    detailDivider: { height: 1, backgroundColor: colors.borderLight, marginHorizontal: 10 },

    notice: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.successLight, padding: 14, borderRadius: 14,
        borderWidth: 1, borderColor: colors.success + '30',
    },
    noticeText: { fontSize: 13, color: colors.successText, marginLeft: 10, flex: 1, lineHeight: 18 },
})