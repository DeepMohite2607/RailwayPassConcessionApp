import React, { useRef, useEffect } from 'react'
import { View, StyleSheet, TouchableOpacity, StatusBar, Dimensions, Image, Platform, Animated } from 'react-native'
import { Text, Title } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'

const { width } = Dimensions.get('window')

export default function DigitalIDCard() {
    const navigation = useNavigation()
    const { profile, user } = useAuthStore()

    const headerFade = useRef(new Animated.Value(0)).current
    const headerSlide = useRef(new Animated.Value(-30)).current
    const cardScale = useRef(new Animated.Value(0.85)).current
    const cardFade = useRef(new Animated.Value(0)).current
    const tiltAnim = useRef(new Animated.Value(0)).current
    const instructionFade = useRef(new Animated.Value(0)).current

    useEffect(() => {
        Animated.sequence([
            Animated.parallel([
                Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.spring(headerSlide, { toValue: 0, friction: 8, useNativeDriver: true }),
            ]),
            Animated.parallel([
                Animated.spring(cardScale, { toValue: 1, friction: 5, tension: 60, useNativeDriver: true }),
                Animated.timing(cardFade, { toValue: 1, duration: 500, useNativeDriver: true }),
            ]),
            Animated.timing(instructionFade, { toValue: 1, duration: 400, useNativeDriver: true }),
        ]).start()

        // Subtle floating animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(tiltAnim, { toValue: 1, duration: 3000, useNativeDriver: true }),
                Animated.timing(tiltAnim, { toValue: 0, duration: 3000, useNativeDriver: true }),
            ])
        ).start()
    }, [])

    const floatTranslate = tiltAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-4, 4],
    })

    const getInitials = (name: string) => {
        return name.split(' ').map(word => word.charAt(0).toUpperCase()).join('').slice(0, 2)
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


                    <Animated.View style={{ opacity: headerFade, transform: [{ translateY: headerSlide }] }}>
                        <View style={styles.headerRow}>
                            <TouchableOpacity onPress={() => navigation.goBack()}>
                                <View style={styles.backCircle}>
                                    <MaterialCommunityIcons name="arrow-left" size={20} color="#FFFFFF" />
                                </View>
                            </TouchableOpacity>
                            <View style={styles.headerCenter}>
                                <Text style={styles.headerTitle}>Digital ID Card</Text>
                                <Text style={styles.headerSubtitle}>Campus identification</Text>
                            </View>
                            <View style={styles.headerBadge}>
                                <MaterialCommunityIcons name="card-account-details" size={18} color="rgba(255,255,255,0.6)" />
                            </View>
                        </View>
                    </Animated.View>
                </LinearGradient>
            </View>

            {/* ID Card */}
            <Animated.View style={[
                styles.cardContainer,
                {
                    opacity: cardFade,
                    transform: [
                        { scale: cardScale },
                        { translateY: floatTranslate },
                    ],
                }
            ]}>
                <View style={styles.idCard}>
                    {/* Card Header */}
                    <LinearGradient
                        colors={[colors.accent, colors.primaryDark]}
                        style={styles.cardHeader}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <View style={styles.cardHeaderDecor} />
                        <Image
                            source={{ uri: 'https://pvppcoe.ac.in/wp-content/uploads/2021/08/cropped-PVPPCOE-Logo-1.png' }}
                            style={styles.collegeLogoImage}
                            resizeMode="contain"
                        />
                        <View style={styles.collegeInfo}>
                            <Text style={styles.collegeName}>PVPPCOE & VA</Text>
                            <Text style={styles.collegeSubtitle}>
                                Padmabhushan Vasantdada Patil Pratishthan College Of Engineering and Visual Arts
                            </Text>
                        </View>
                    </LinearGradient>

                    {/* Accent Stripe */}
                    <LinearGradient
                        colors={[colors.warning, colors.warning + '80', colors.accent]}
                        style={styles.accentStripe}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    />

                    {/* Student Photo & Info */}
                    <View style={styles.cardBody}>
                        <View style={styles.photoContainer}>
                            <LinearGradient
                                colors={[colors.accent + '20', colors.primaryLight + '10']}
                                style={styles.photo}
                            >
                                <Text style={styles.photoText}>
                                    {getInitials(profile?.full_name || 'Student')}
                                </Text>
                            </LinearGradient>
                            <View style={styles.verifiedBadge}>
                                <MaterialCommunityIcons name="check-decagram" size={20} color={colors.success} />
                            </View>
                        </View>

                        <View style={styles.infoContainer}>
                            <Text style={styles.studentName}>{profile?.full_name || 'Student Name'}</Text>

                            <View style={styles.infoRow}>
                                <View style={[styles.infoIconWrap, { backgroundColor: colors.accent + '10' }]}>
                                    <MaterialCommunityIcons name="identifier" size={14} color={colors.accent} />
                                </View>
                                <View style={styles.infoTextWrap}>
                                    <Text style={styles.infoLabel}>Roll No</Text>
                                    <Text style={styles.infoValue}>{profile?.roll_number || 'N/A'}</Text>
                                </View>
                            </View>

                            <View style={styles.infoRow}>
                                <View style={[styles.infoIconWrap, { backgroundColor: colors.success + '10' }]}>
                                    <MaterialCommunityIcons name="book-education" size={14} color={colors.success} />
                                </View>
                                <View style={styles.infoTextWrap}>
                                    <Text style={styles.infoLabel}>Department</Text>
                                    <Text style={styles.infoValue}>{profile?.department || 'N/A'}</Text>
                                </View>
                            </View>

                            <View style={styles.infoRow}>
                                <View style={[styles.infoIconWrap, { backgroundColor: colors.warning + '10' }]}>
                                    <MaterialCommunityIcons name="calendar-account" size={14} color={colors.warning} />
                                </View>
                                <View style={styles.infoTextWrap}>
                                    <Text style={styles.infoLabel}>Year</Text>
                                    <Text style={styles.infoValue}>{profile?.year || 'N/A'}</Text>
                                </View>
                            </View>

                            <View style={styles.infoRow}>
                                <View style={[styles.infoIconWrap, { backgroundColor: colors.primaryLight + '10' }]}>
                                    <MaterialCommunityIcons name="email" size={14} color={colors.primaryLight} />
                                </View>
                                <View style={styles.infoTextWrap}>
                                    <Text style={styles.infoLabel}>Email</Text>
                                    <Text style={styles.infoValueSmall} numberOfLines={1}>
                                        {user?.email || 'N/A'}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.infoRow}>
                                <View style={[styles.infoIconWrap, { backgroundColor: colors.error + '10' }]}>
                                    <MaterialCommunityIcons name="map-marker" size={14} color={colors.error} />
                                </View>
                                <View style={styles.infoTextWrap}>
                                    <Text style={styles.infoLabel}>Address</Text>
                                    <Text style={styles.infoValueSmall} numberOfLines={2}>
                                        {profile?.home_address || 'N/A'}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.infoRow}>
                                <View style={[styles.infoIconWrap, { backgroundColor: colors.accent + '10' }]}>
                                    <MaterialCommunityIcons name="train" size={14} color={colors.accent} />
                                </View>
                                <View style={styles.infoTextWrap}>
                                    <Text style={styles.infoLabel}>Nearest Station</Text>
                                    <Text style={styles.infoValue}>{profile?.nearest_station || 'N/A'}</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* QR Code Section */}
                    <View style={styles.qrSection}>
                        <View style={styles.qrBox}>
                            <View style={styles.qrPlaceholder}>
                                <MaterialCommunityIcons name="qrcode" size={72} color={colors.primaryDark} />
                            </View>
                        </View>
                        <View style={styles.qrInfo}>
                            <Text style={styles.qrTitle}>Quick Scan</Text>
                            <Text style={styles.qrText}>Scan for digital verification</Text>
                        </View>
                    </View>

                    {/* Card Footer */}
                    <LinearGradient
                        colors={[colors.primaryDark, '#1a0a3e']}
                        style={styles.cardFooter}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <View style={styles.footerItem}>
                            <MaterialCommunityIcons name="fingerprint" size={14} color="rgba(255,255,255,0.5)" />
                            <Text style={styles.footerText}>
                                ID: {user?.id?.substring(0, 8).toUpperCase() || 'N/A'}
                            </Text>
                        </View>
                        <View style={styles.footerItem}>
                            <MaterialCommunityIcons name="calendar-check" size={14} color="rgba(255,255,255,0.5)" />
                            <Text style={styles.footerText}>Valid: 2024-2025</Text>
                        </View>
                    </LinearGradient>
                </View>
            </Animated.View>

            {/* Instructions */}
            <Animated.View style={[styles.instructions, { opacity: instructionFade }]}>
                <View style={styles.instructionIconWrap}>
                    <MaterialCommunityIcons name="information" size={18} color={colors.accent} />
                </View>
                <Text style={styles.instructionText}>
                    This digital ID card can be used for verification purposes within the campus.
                </Text>
            </Animated.View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1, backgroundColor: colors.background,
        ...Platform.select({
            web: { height: '100vh' as any, overflow: 'auto' as any },
            default: {},
        }),
    },

    // Header
    headerWrap: { flexShrink: 0 },
    header: {
        paddingTop: Platform.OS === 'web' ? 24 : 56,
        paddingHorizontal: spacing.lg, paddingBottom: spacing.lg,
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
        position: 'absolute', top: '25%', left: -80,
        width: 300, height: 300, borderRadius: 150,
        backgroundColor: colors.pinkSurface,
        opacity: 0.4, transform: [{ scale: 1.6 }],
    },
    backgroundBlob2: {
        position: 'absolute', bottom: '15%', right: -100,
        width: 350, height: 350, borderRadius: 175,
        backgroundColor: colors.purpleTint,
        opacity: 0.3, transform: [{ scale: 1.3 }],
    },
    headerRow: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    },
    backCircle: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.12)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
    },
    headerCenter: { alignItems: 'center' },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.5 },
    headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
    headerBadge: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center', alignItems: 'center',
    },

    // ID Card
    cardContainer: {
        alignItems: 'center', marginTop: spacing.xl, paddingHorizontal: spacing.lg,
    },
    idCard: {
        width: Math.min(width - spacing.lg * 2, 400),
        backgroundColor: '#fff', borderRadius: borderRadius.xxxl,
        overflow: 'hidden',
        ...Platform.select({
            web: { boxShadow: '0 20px 50px rgba(124,58,237,0.2), 0 4px 15px rgba(0,0,0,0.1)' } as any,
            default: {
                elevation: 20, shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 15 },
                shadowOpacity: 0.25, shadowRadius: 30,
            },
        }),
    },

    // Card Header
    cardHeader: {
        flexDirection: 'row', alignItems: 'center',
        padding: spacing.lg, overflow: 'hidden',
    },
    cardHeaderDecor: {
        position: 'absolute', top: -20, right: -20,
        width: 100, height: 100, borderRadius: 50,
        backgroundColor: 'rgba(255,255,255,0.08)',
    },
    collegeLogoImage: {
        width: 56, height: 56, backgroundColor: '#fff',
        borderRadius: 16,
    },
    collegeInfo: { marginLeft: spacing.md, flex: 1 },
    collegeName: { fontSize: 20, fontWeight: '900', color: '#fff', letterSpacing: -0.5 },
    collegeSubtitle: { fontSize: 9, color: 'rgba(255,255,255,0.85)', lineHeight: 13 },

    // Accent stripe
    accentStripe: { height: 3 },

    // Card body
    cardBody: {
        flexDirection: 'row', padding: spacing.lg, backgroundColor: '#FFFFFF',
    },
    photoContainer: { marginRight: spacing.lg, position: 'relative' },
    photo: {
        width: 88, height: 108, borderRadius: borderRadius.lg,
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: colors.accent + '40',
    },
    photoText: { fontSize: 30, fontWeight: '800', color: colors.accent },
    verifiedBadge: {
        position: 'absolute', bottom: -6, right: -6,
        backgroundColor: '#fff', borderRadius: 12,
        padding: 2,
        ...Platform.select({
            web: { boxShadow: '0 2px 8px rgba(0,0,0,0.15)' } as any,
            default: { elevation: 4 },
        }),
    },
    infoContainer: { flex: 1 },
    studentName: {
        fontSize: 17, fontWeight: '800', color: '#1E1B4B',
        marginBottom: spacing.sm + 2, letterSpacing: -0.3,
    },
    infoRow: {
        flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs + 2,
    },
    infoIconWrap: {
        width: 26, height: 26, borderRadius: 8,
        justifyContent: 'center', alignItems: 'center', marginRight: spacing.xs + 2,
    },
    infoTextWrap: { flex: 1 },
    infoLabel: { fontSize: 10, color: '#9CA3AF', fontWeight: '600' },
    infoValue: { fontSize: 12, fontWeight: '700', color: '#1E1B4B' },
    infoValueSmall: { fontSize: 11, fontWeight: '600', color: '#1E1B4B' },

    // QR Section
    qrSection: {
        flexDirection: 'row', alignItems: 'center',
        paddingVertical: spacing.md, paddingHorizontal: spacing.lg,
        backgroundColor: '#F8F7FF', borderTopWidth: 1,
        borderTopColor: '#EDE9FE',
    },
    qrBox: {},
    qrPlaceholder: {
        padding: spacing.sm, backgroundColor: '#fff',
        borderRadius: borderRadius.lg,
        ...Platform.select({
            web: { boxShadow: '0 2px 8px rgba(124,58,237,0.1)' } as any,
            default: { elevation: 3 },
        }),
    },
    qrInfo: { marginLeft: spacing.md, flex: 1 },
    qrTitle: { fontSize: 14, fontWeight: '800', color: colors.primaryDark, marginBottom: 2 },
    qrText: { fontSize: 12, color: '#6B7280' },

    // Card footer
    cardFooter: {
        flexDirection: 'row', justifyContent: 'space-between',
        paddingVertical: spacing.md, paddingHorizontal: spacing.lg,
    },
    footerItem: { flexDirection: 'row', alignItems: 'center' },
    footerText: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginLeft: 4, fontWeight: '600' },

    // Instructions
    instructions: {
        flexDirection: 'row', alignItems: 'center',
        marginTop: spacing.xl, marginHorizontal: spacing.lg,
        padding: spacing.md + 2, backgroundColor: colors.surface,
        borderRadius: borderRadius.xl, borderWidth: 1,
        borderColor: colors.purpleBorder,
    },
    instructionIconWrap: {
        width: 32, height: 32, borderRadius: 10,
        backgroundColor: colors.accent + '12',
        justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm,
    },
    instructionText: {
        flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 18,
    },
})
