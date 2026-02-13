import React from 'react'
import { View, StyleSheet, TouchableOpacity, StatusBar, Dimensions, Image } from 'react-native'
import { Text, Title, Paragraph } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { LinearGradient } from 'expo-linear-gradient'
import { colors, spacing, borderRadius } from '../../constants/theme'

const { width, height } = Dimensions.get('window')

export default function WelcomeScreen() {
    const navigation = useNavigation()

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            <LinearGradient
                colors={[colors.primaryDark, colors.primary]}
                style={StyleSheet.absoluteFill}
            />

            <View style={styles.logoSection}>
                <View style={styles.logoContainer}>
                    <MaterialCommunityIcons name="train" size={64} color={colors.accent} />
                </View>
                <Title style={styles.appTitle}>PVPPCOE</Title>
                <Paragraph style={styles.collegeFullName}>Padmabhushan Vasantdada Patil Pratishthan College Of Engineering and Visual Arts</Paragraph>
                <Paragraph style={styles.tagline}>Smart Railway Concession Portal</Paragraph>
            </View>

            <View style={styles.selectionSection}>
                <Text style={styles.selectionTitle}>Continue as</Text>

                <TouchableOpacity
                    style={styles.card}
                    onPress={() => navigation.navigate('StudentLogin' as never)}
                    activeOpacity={0.8}
                >
                    <LinearGradient
                        colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
                        style={styles.cardGradient}
                    >
                        <View style={[styles.iconBox, { backgroundColor: colors.accent + '20' }]}>
                            <MaterialCommunityIcons name="school-outline" size={32} color={colors.accent} />
                        </View>
                        <View style={styles.cardText}>
                            <Text style={styles.roleTitle}>Student</Text>
                            <Text style={styles.roleDesc}>Apply for concessions and view campus events</Text>
                        </View>
                        <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
                    </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.card}
                    onPress={() => navigation.navigate('AdminLogin' as never)}
                    activeOpacity={0.8}
                >
                    <LinearGradient
                        colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
                        style={styles.cardGradient}
                    >
                        <View style={[styles.iconBox, { backgroundColor: colors.primaryLight + '20' }]}>
                            <MaterialCommunityIcons name="shield-check-outline" size={32} color={colors.primaryLight} />
                        </View>
                        <View style={styles.cardText}>
                            <Text style={styles.roleTitle}>Administrator</Text>
                            <Text style={styles.roleDesc}>Manage applications and campus notices</Text>
                        </View>
                        <MaterialCommunityIcons name="chevron-right" size={24} color={colors.textMuted} />
                    </LinearGradient>
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>Powered by College Administration</Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.primaryDark,
        justifyContent: 'center',
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: spacing.xxl,
    },
    logoContainer: {
        width: 120,
        height: 120,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.05)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: spacing.lg,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    appTitle: {
        fontSize: 36,
        fontWeight: 'bold',
        color: colors.textPrimary,
        letterSpacing: -1,
    },
    collegeFullName: {
        fontSize: 14,
        color: colors.textPrimary,
        textAlign: 'center',
        paddingHorizontal: spacing.xl,
        marginBottom: spacing.xs,
        fontWeight: '600',
    },
    tagline: {
        fontSize: 14,
        color: colors.textSecondary,
        opacity: 0.8,
    },
    selectionSection: {
        paddingHorizontal: spacing.xl,
    },
    selectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.lg,
        textAlign: 'center',
    },
    card: {
        marginBottom: spacing.md,
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    cardGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.lg,
    },
    iconBox: {
        width: 60,
        height: 60,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: spacing.lg,
    },
    cardText: {
        flex: 1,
    },
    roleTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: 2,
    },
    roleDesc: {
        fontSize: 13,
        color: colors.textSecondary,
        lineHeight: 18,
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
