import React, { useEffect, useRef } from 'react'
import { View, StyleSheet, TouchableOpacity, StatusBar, Dimensions, Animated, Platform } from 'react-native'
import { Text, Title, Paragraph } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, spacing, borderRadius } from '../../constants/theme'

const { width, height } = Dimensions.get('window')

export default function WelcomeScreen() {
    const navigation = useNavigation()

    // Animations
    const logoScale = useRef(new Animated.Value(0)).current
    const logoRotate = useRef(new Animated.Value(0)).current
    const titleOpacity = useRef(new Animated.Value(0)).current
    const titleSlide = useRef(new Animated.Value(30)).current
    const subtitleOpacity = useRef(new Animated.Value(0)).current
    const cardOpacity1 = useRef(new Animated.Value(0)).current
    const cardSlide1 = useRef(new Animated.Value(60)).current
    const cardOpacity2 = useRef(new Animated.Value(0)).current
    const cardSlide2 = useRef(new Animated.Value(60)).current
    const footerOpacity = useRef(new Animated.Value(0)).current
    const pulseAnim = useRef(new Animated.Value(1)).current

    useEffect(() => {
        // Orchestrated entrance animation sequence
        Animated.sequence([
            // Logo bounces in
            Animated.spring(logoScale, {
                toValue: 1,
                friction: 5,
                tension: 80,
                useNativeDriver: true,
            }),
            // Title fades and slides up
            Animated.parallel([
                Animated.timing(titleOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
                Animated.timing(titleSlide, { toValue: 0, duration: 400, useNativeDriver: true }),
            ]),
            // Subtitle fades in
            Animated.timing(subtitleOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
            // Cards stagger in
            Animated.stagger(150, [
                Animated.parallel([
                    Animated.timing(cardOpacity1, { toValue: 1, duration: 400, useNativeDriver: true }),
                    Animated.spring(cardSlide1, { toValue: 0, friction: 8, useNativeDriver: true }),
                ]),
                Animated.parallel([
                    Animated.timing(cardOpacity2, { toValue: 1, duration: 400, useNativeDriver: true }),
                    Animated.spring(cardSlide2, { toValue: 0, friction: 8, useNativeDriver: true }),
                ]),
            ]),
            // Footer
            Animated.timing(footerOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        ]).start()

        // Continuous subtle pulse on logo
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
                Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
            ])
        ).start()
    }, [])

    const spin = logoRotate.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    })

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Background gradient circles */}
            <View style={styles.bgCircle1} />
            <View style={styles.bgCircle2} />
            <View style={styles.bgCircle3} />

            <View style={styles.logoSection}>
                <Animated.View style={[
                    styles.logoContainer,
                    { transform: [{ scale: Animated.multiply(logoScale, pulseAnim) }] }
                ]}>
                    <LinearGradient
                        colors={[colors.primary, colors.primaryDark]}
                        style={styles.logoGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    >
                        <MaterialCommunityIcons name="train" size={56} color="#FFFFFF" />
                    </LinearGradient>
                </Animated.View>
                <Animated.View style={{ opacity: titleOpacity, transform: [{ translateY: titleSlide }] }}>
                    <Title style={styles.appTitle}>PVPPCOE&VA</Title>
                </Animated.View>
                <Animated.View style={{ opacity: subtitleOpacity }}>
                    <Paragraph style={styles.collegeFullName}>Padmabhushan Vasantdada Patil Pratishthan College Of Engineering and Visual Arts</Paragraph>
                    <Text style={styles.tagline}>Smart Railway Concession Portal</Text>
                </Animated.View>
            </View>

            <View style={styles.selectionSection}>
                <Animated.View style={{ opacity: cardOpacity1, transform: [{ translateY: cardSlide1 }] }}>
                    <Text style={styles.selectionTitle}>Continue as</Text>
                </Animated.View>

                <Animated.View style={{ opacity: cardOpacity1, transform: [{ translateY: cardSlide1 }] }}>
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() => navigation.navigate('StudentLogin' as never)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.cardInner}>
                            <View style={[styles.iconBox, { backgroundColor: 'rgba(124, 58, 237, 0.1)' }]}>
                                <MaterialCommunityIcons name="school-outline" size={30} color={colors.accent} />
                            </View>
                            <View style={styles.cardText}>
                                <Text style={styles.roleTitle}>Student</Text>
                                <Text style={styles.roleDesc}>Apply for concessions and view campus events</Text>
                            </View>
                            <View style={styles.arrowCircle}>
                                <MaterialCommunityIcons name="chevron-right" size={20} color={colors.accent} />
                            </View>
                        </View>
                    </TouchableOpacity>
                </Animated.View>

                <Animated.View style={{ opacity: cardOpacity2, transform: [{ translateY: cardSlide2 }] }}>
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() => navigation.navigate('AdminLogin' as never)}
                        activeOpacity={0.7}
                    >
                        <View style={styles.cardInner}>
                            <View style={[styles.iconBox, { backgroundColor: 'rgba(74, 26, 138, 0.1)' }]}>
                                <MaterialCommunityIcons name="shield-check-outline" size={30} color={colors.primaryDark} />
                            </View>
                            <View style={styles.cardText}>
                                <Text style={styles.roleTitle}>Administrator</Text>
                                <Text style={styles.roleDesc}>Manage applications and campus notices</Text>
                            </View>
                            <View style={styles.arrowCircle}>
                                <MaterialCommunityIcons name="chevron-right" size={20} color={colors.primaryDark} />
                            </View>
                        </View>
                    </TouchableOpacity>
                </Animated.View>
            </View>

            <Animated.View style={[styles.footer, { opacity: footerOpacity }]}>
                <Text style={styles.footerText}>Powered by College Administration</Text>
            </Animated.View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        justifyContent: 'center',
    },
    bgCircle1: {
        position: 'absolute',
        top: -100,
        right: -80,
        width: 300,
        height: 300,
        borderRadius: 150,
        backgroundColor: 'rgba(124, 58, 237, 0.06)',
    },
    bgCircle2: {
        position: 'absolute',
        bottom: -50,
        left: -100,
        width: 250,
        height: 250,
        borderRadius: 125,
        backgroundColor: 'rgba(139, 92, 246, 0.05)',
    },
    bgCircle3: {
        position: 'absolute',
        top: height * 0.4,
        left: width * 0.6,
        width: 180,
        height: 180,
        borderRadius: 90,
        backgroundColor: 'rgba(124, 58, 237, 0.04)',
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: spacing.xxl,
    },
    logoContainer: {
        marginBottom: spacing.lg,
        ...Platform.select({
            web: {
                boxShadow: '0 12px 40px rgba(124, 58, 237, 0.3)',
            },
            default: {
                elevation: 15,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 12 },
                shadowOpacity: 0.3,
                shadowRadius: 20,
            }
        }),
    },
    logoGradient: {
        width: 110,
        height: 110,
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
    },
    appTitle: {
        fontSize: 38,
        fontWeight: 'bold',
        color: colors.textPrimary,
        letterSpacing: -1,
    },
    collegeFullName: {
        fontSize: 13,
        color: colors.textSecondary,
        textAlign: 'center',
        paddingHorizontal: spacing.xl,
        marginBottom: spacing.xs,
        fontWeight: '500',
    },
    tagline: {
        fontSize: 15,
        color: colors.accent,
        fontWeight: '600',
        textAlign: 'center',
    },
    selectionSection: {
        paddingHorizontal: spacing.xl,
    },
    selectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.textPrimary,
        marginBottom: spacing.lg,
        textAlign: 'center',
    },
    card: {
        marginBottom: spacing.md,
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.purpleBorder,
        ...Platform.select({
            web: {
                boxShadow: '0 4px 20px rgba(124, 58, 237, 0.08)',
            },
            default: {
                elevation: 4,
                shadowColor: colors.accent,
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 12,
            }
        }),
    },
    cardInner: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.lg,
    },
    iconBox: {
        width: 56,
        height: 56,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.lg,
    },
    cardText: {
        flex: 1,
    },
    roleTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: 2,
    },
    roleDesc: {
        fontSize: 13,
        color: colors.textSecondary,
        lineHeight: 18,
    },
    arrowCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: colors.purpleTint,
        justifyContent: 'center',
        alignItems: 'center',
    },
    footer: {
        position: 'absolute',
        bottom: 50,
        width: '100%',
        alignItems: 'center',
    },
    footerText: {
        fontSize: 12,
        color: colors.textMuted,
        letterSpacing: 1,
    },
})
