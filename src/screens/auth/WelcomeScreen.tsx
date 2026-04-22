import React, { useEffect, useRef } from 'react'
import { View, StyleSheet, TouchableOpacity, StatusBar, Dimensions, Animated, Platform } from 'react-native'
import { Text, Title } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, spacing, borderRadius, gradients } from '../../constants/theme'
import { isStudentVariant } from '../../constants/appVariant'

const { width, height } = Dimensions.get('window')

export default function WelcomeScreen() {
    const navigation = useNavigation()

    const logoScale = useRef(new Animated.Value(0)).current
    const titleOpacity = useRef(new Animated.Value(0)).current
    const titleSlide = useRef(new Animated.Value(30)).current
    const subtitleOpacity = useRef(new Animated.Value(0)).current
    const cardOpacity1 = useRef(new Animated.Value(0)).current
    const cardSlide1 = useRef(new Animated.Value(50)).current
    const cardOpacity2 = useRef(new Animated.Value(0)).current
    const cardSlide2 = useRef(new Animated.Value(50)).current
    const footerOpacity = useRef(new Animated.Value(0)).current
    const pulseAnim = useRef(new Animated.Value(1)).current

    useEffect(() => {
        Animated.sequence([
            Animated.spring(logoScale, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
            Animated.parallel([
                Animated.timing(titleOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
                Animated.timing(titleSlide, { toValue: 0, duration: 400, useNativeDriver: true }),
            ]),
            Animated.timing(subtitleOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
            Animated.stagger(120, [
                Animated.parallel([
                    Animated.timing(cardOpacity1, { toValue: 1, duration: 400, useNativeDriver: true }),
                    Animated.spring(cardSlide1, { toValue: 0, friction: 7, useNativeDriver: true }),
                ]),
                Animated.parallel([
                    Animated.timing(cardOpacity2, { toValue: 1, duration: 400, useNativeDriver: true }),
                    Animated.spring(cardSlide2, { toValue: 0, friction: 7, useNativeDriver: true }),
                ]),
            ]),
            Animated.timing(footerOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        ]).start()

        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.04, duration: 2000, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
            ])
        ).start()
    }, [])

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Background blobs */}
            <View style={styles.blob1} />
            <View style={styles.blob2} />
            <View style={styles.blob3} />

            <View style={styles.logoSection}>
                <Animated.View style={[
                    styles.logoShadow,
                    { transform: [{ scale: Animated.multiply(logoScale, pulseAnim) }] }
                ]}>
                    <LinearGradient
                        colors={gradients.header as [string, string, ...string[]]}
                        style={styles.logoOuter}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <MaterialCommunityIcons name="train" size={44} color="#FFFFFF" />
                    </LinearGradient>
                </Animated.View>

                <Animated.View style={{ opacity: titleOpacity, transform: [{ translateY: titleSlide }] }}>
                    <Title style={styles.appTitle}>PVPPCOE&VA</Title>
                </Animated.View>
                <Animated.View style={{ opacity: subtitleOpacity, alignItems: 'center' }}>
                    <Text style={styles.college}>
                        Padmabhushan Vasantdada Patil Pratishthan{'\n'}College Of Engineering & Visual Arts
                    </Text>
                    <View style={styles.pillBadge}>
                        <MaterialCommunityIcons name="train" size={13} color={colors.primary} />
                        <Text style={styles.pillText}>Smart Railway Concession Portal</Text>
                    </View>
                </Animated.View>
            </View>

            <View style={styles.cardSection}>
                <Animated.View style={{ opacity: cardOpacity1, transform: [{ translateY: cardSlide1 }] }}>
                    <Text style={styles.cardSectionTitle}>Get Started</Text>
                </Animated.View>

                {Platform.OS !== 'web' && (
                    <Animated.View style={{ opacity: cardOpacity1, transform: [{ translateY: cardSlide1 }] }}>
                        <TouchableOpacity
                            style={styles.optionCard}
                            onPress={() => navigation.navigate('StudentLogin' as never)}
                            activeOpacity={0.75}
                        >
                            <LinearGradient
                                colors={['rgba(99,103,255,0.05)', 'rgba(201,190,255,0.05)']}
                                style={StyleSheet.absoluteFillObject}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            />
                            <View style={[styles.optionIcon, { backgroundColor: 'rgba(99,103,255,0.10)' }]}>
                                <MaterialCommunityIcons name="school-outline" size={26} color={colors.primary} />
                            </View>
                            <View style={styles.optionText}>
                                <Text style={styles.optionTitle}>Student Portal</Text>
                                <Text style={styles.optionDesc}>Apply for concessions & view events</Text>
                            </View>
                            <View style={styles.optionArrow}>
                                <MaterialCommunityIcons name="chevron-right" size={20} color={colors.primary} />
                            </View>
                        </TouchableOpacity>
                    </Animated.View>
                )}

                {Platform.OS === 'web' && !isStudentVariant && (
                    <Animated.View style={{ opacity: cardOpacity2, transform: [{ translateY: cardSlide2 }] }}>
                        <TouchableOpacity
                            style={styles.optionCard}
                            onPress={() => navigation.navigate('AdminLogin' as never)}
                            activeOpacity={0.75}
                        >
                            <LinearGradient
                                colors={['rgba(255,219,253,0.12)', 'rgba(201,190,255,0.06)']}
                                style={StyleSheet.absoluteFillObject}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                            />
                            <View style={[styles.optionIcon, { backgroundColor: 'rgba(255,219,253,0.20)' }]}>
                                <MaterialCommunityIcons name="shield-check-outline" size={26} color={colors.primaryDark} />
                            </View>
                            <View style={styles.optionText}>
                                <Text style={styles.optionTitle}>Admin Portal</Text>
                                <Text style={styles.optionDesc}>Manage applications & notices</Text>
                            </View>
                            <View style={styles.optionArrow}>
                                <MaterialCommunityIcons name="chevron-right" size={20} color={colors.primaryDark} />
                            </View>
                        </TouchableOpacity>
                    </Animated.View>
                )}
            </View>

            <Animated.View style={[styles.footer, { opacity: footerOpacity }]}>
                <Text style={styles.footerText}>Powered by College Administration</Text>
            </Animated.View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background, justifyContent: 'center' },

    blob1: {
        position: 'absolute', top: -100, right: -80,
        width: 280, height: 280, borderRadius: 140,
        backgroundColor: 'rgba(99,103,255,0.06)',
    },
    blob2: {
        position: 'absolute', bottom: -60, left: -100,
        width: 240, height: 240, borderRadius: 120,
        backgroundColor: 'rgba(255,219,253,0.12)',
    },
    blob3: {
        position: 'absolute', top: height * 0.38, left: width * 0.5,
        width: 140, height: 140, borderRadius: 70,
        backgroundColor: 'rgba(201,190,255,0.08)',
    },

    logoSection: { alignItems: 'center', marginBottom: spacing.xxl },
    logoShadow: {
        marginBottom: spacing.lg,
        ...Platform.select({
            web: { boxShadow: '0 14px 44px rgba(99,103,255,0.28)' },
            default: { elevation: 14, shadowColor: colors.primary, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.28, shadowRadius: 22 },
        }),
    },
    logoOuter: {
        width: 100, height: 100, borderRadius: 30,
        justifyContent: 'center', alignItems: 'center',
    },
    appTitle: { fontSize: 34, fontWeight: '800', color: colors.textPrimary, letterSpacing: -0.5 },
    college: {
        fontSize: 12.5, color: colors.textSecondary, textAlign: 'center',
        paddingHorizontal: spacing.xl, marginBottom: spacing.sm, lineHeight: 19, fontWeight: '500',
    },
    pillBadge: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: 'rgba(99,103,255,0.07)',
        paddingHorizontal: 14, paddingVertical: 6,
        borderRadius: borderRadius.full,
        borderWidth: 1, borderColor: 'rgba(99,103,255,0.12)',
    },
    pillText: { fontSize: 12, fontWeight: '700', color: colors.primary, marginLeft: 6, letterSpacing: 0.3 },

    cardSection: { paddingHorizontal: spacing.xl },
    cardSectionTitle: { fontSize: 20, fontWeight: '800', color: colors.textPrimary, marginBottom: spacing.md },

    optionCard: {
        marginBottom: spacing.md, borderRadius: borderRadius.xl,
        overflow: 'hidden', backgroundColor: colors.surface,
        flexDirection: 'row', alignItems: 'center', padding: spacing.lg,
        borderWidth: 1.5, borderColor: colors.border,
        ...Platform.select({
            web: { boxShadow: '0 3px 18px rgba(99,103,255,0.06)' },
            default: { elevation: 3, shadowColor: colors.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 14 },
        }),
    },
    optionIcon: {
        width: 50, height: 50, borderRadius: 16,
        justifyContent: 'center', alignItems: 'center', marginRight: spacing.md,
    },
    optionText: { flex: 1 },
    optionTitle: { fontSize: 16, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
    optionDesc: { fontSize: 13, color: colors.textSecondary, lineHeight: 17 },
    optionArrow: {
        width: 36, height: 36, borderRadius: 12,
        backgroundColor: colors.surfaceLight,
        justifyContent: 'center', alignItems: 'center',
    },

    footer: { position: 'absolute', bottom: 40, width: '100%', alignItems: 'center' },
    footerText: { fontSize: 11, color: colors.textMuted, letterSpacing: 1.2, fontWeight: '600', textTransform: 'uppercase' },
})
