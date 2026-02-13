import React from 'react'
import { View, StyleSheet, TouchableOpacity, StatusBar, Dimensions, Image, Platform } from 'react-native'
import { Text, Title } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, borderRadius } from '../../constants/theme'

const { width } = Dimensions.get('window')

export default function DigitalIDCard() {
    const navigation = useNavigation()
    const { profile, user } = useAuthStore()

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase())
            .join('')
            .slice(0, 2)
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Title style={styles.headerTitle}>Digital ID Card</Title>
                <View style={{ width: 24 }} />
            </View>

            {/* ID Card */}
            <View style={styles.cardContainer}>
                <View style={styles.idCard}>
                    {/* Card Header */}
                    <View style={styles.cardHeader}>
                        <Image
                            source={{ uri: 'https://pvppcoe.ac.in/wp-content/uploads/2021/08/cropped-PVPPCOE-Logo-1.png' }}
                            style={styles.collegeLogoImage}
                            resizeMode="contain"
                        />
                        <View style={styles.collegeInfo}>
                            <Text style={styles.collegeName}>PVPPCOE & VA</Text>
                            <Text style={styles.collegeSubtitle}>Padmabhushan Vasantdada Patil Pratishthan College Of Engineering and Visual Arts</Text>
                        </View>
                    </View>

                    {/* Divider */}
                    <View style={styles.divider} />

                    {/* Student Photo & Info */}
                    <View style={styles.cardBody}>
                        <View style={styles.photoContainer}>
                            <View style={styles.photo}>
                                <Text style={styles.photoText}>
                                    {getInitials(profile?.full_name || 'Student')}
                                </Text>
                            </View>
                        </View>

                        <View style={styles.infoContainer}>
                            <Text style={styles.studentName}>{profile?.full_name || 'Student Name'}</Text>

                            <View style={styles.infoRow}>
                                <MaterialCommunityIcons name="identifier" size={16} color={colors.accent} />
                                <Text style={styles.infoLabel}>Roll No:</Text>
                                <Text style={styles.infoValue}>{profile?.roll_number || 'N/A'}</Text>
                            </View>

                            <View style={styles.infoRow}>
                                <MaterialCommunityIcons name="book-education" size={16} color={colors.accent} />
                                <Text style={styles.infoLabel}>Department:</Text>
                                <Text style={styles.infoValue}>{profile?.department || 'N/A'}</Text>
                            </View>

                            <View style={styles.infoRow}>
                                <MaterialCommunityIcons name="calendar-account" size={16} color={colors.accent} />
                                <Text style={styles.infoLabel}>Year:</Text>
                                <Text style={styles.infoValue}>{profile?.year || 'N/A'}</Text>
                            </View>

                            <View style={styles.infoRow}>
                                <MaterialCommunityIcons name="email" size={16} color={colors.accent} />
                                <Text style={styles.infoLabel}>Email:</Text>
                                <Text style={styles.infoValueSmall} numberOfLines={1}>
                                    {user?.email || 'N/A'}
                                </Text>
                            </View>

                            <View style={styles.infoRow}>
                                <MaterialCommunityIcons name="map-marker" size={16} color={colors.accent} />
                                <Text style={styles.infoLabel}>Address:</Text>
                                <Text style={styles.infoValueSmall} numberOfLines={2}>
                                    {profile?.home_address || 'N/A'}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* QR Code Section */}
                    <View style={styles.qrSection}>
                        <View style={styles.qrPlaceholder}>
                            <MaterialCommunityIcons name="qrcode" size={80} color={colors.primaryDark} />
                        </View>
                        <Text style={styles.qrText}>Scan for details</Text>
                    </View>

                    {/* Card Footer */}
                    <View style={styles.cardFooter}>
                        <Text style={styles.footerText}>
                            ID: {user?.id?.substring(0, 8).toUpperCase() || 'N/A'}
                        </Text>
                        <Text style={styles.footerText}>
                            Valid: 2024-2025
                        </Text>
                    </View>
                </View>

                {/* Card Shadow Effect */}
                <View style={styles.cardShadow} />
            </View>

            {/* Instructions */}
            <View style={styles.instructions}>
                <MaterialCommunityIcons name="information-outline" size={20} color={colors.textMuted} />
                <Text style={styles.instructionText}>
                    This digital ID card can be used for verification purposes within the campus.
                </Text>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 60,
        paddingHorizontal: spacing.lg,
        paddingBottom: spacing.md,
        backgroundColor: colors.primaryDark,
    },
    backButton: {
        padding: spacing.xs,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    cardContainer: {
        alignItems: 'center',
        marginTop: spacing.xl,
        paddingHorizontal: spacing.lg,
    },
    idCard: {
        width: width - spacing.lg * 2,
        backgroundColor: '#fff',
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        ...Platform.select({
            web: {
                boxShadow: '0 10px 20px rgba(0,0,0,0.3)',
            },
            default: {
                elevation: 10,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.3,
                shadowRadius: 20,
            }
        })
    },
    cardShadow: {
        position: 'absolute',
        bottom: -10,
        width: width - spacing.lg * 4,
        height: 20,
        borderRadius: borderRadius.xl,
        zIndex: -1,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        backgroundColor: colors.accent,
    },
    collegeLogoImage: {
        width: 60,
        height: 60,
        backgroundColor: '#fff',
        borderRadius: 30,
    },
    collegeInfo: {
        marginLeft: spacing.md,
        flex: 1,
    },
    collegeName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    collegeSubtitle: {
        fontSize: 10,
        color: 'rgba(255,255,255,0.9)',
        lineHeight: 14,
    },
    divider: {
        height: 4,
        backgroundColor: colors.warning,
    },
    cardBody: {
        flexDirection: 'row',
        padding: spacing.lg,
    },
    photoContainer: {
        marginRight: spacing.lg,
    },
    photo: {
        width: 90,
        height: 110,
        backgroundColor: colors.surfaceLight,
        borderRadius: borderRadius.md,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: colors.accent,
    },
    photoText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: colors.accent,
    },
    infoContainer: {
        flex: 1,
    },
    studentName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.primaryDark,
        marginBottom: spacing.md,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    infoLabel: {
        fontSize: 12,
        color: colors.textMuted,
        marginLeft: spacing.xs,
        width: 80,
    },
    infoValue: {
        fontSize: 13,
        fontWeight: '600',
        color: colors.primaryDark,
        flex: 1,
    },
    infoValueSmall: {
        fontSize: 11,
        fontWeight: '600',
        color: colors.primaryDark,
        flex: 1,
    },
    qrSection: {
        alignItems: 'center',
        paddingVertical: spacing.md,
        backgroundColor: '#f8f9fa',
    },
    qrPlaceholder: {
        padding: spacing.md,
        backgroundColor: '#fff',
        borderRadius: borderRadius.md,
        elevation: 2,
    },
    qrText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: colors.primaryDark,
        marginTop: spacing.sm,
        letterSpacing: 0.5,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: spacing.md,
        backgroundColor: colors.primaryDark,
    },
    footerText: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.8)',
    },
    instructions: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: spacing.xl,
        marginHorizontal: spacing.lg,
        padding: spacing.md,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.md,
    },
    instructionText: {
        flex: 1,
        fontSize: 13,
        color: colors.textSecondary,
        marginLeft: spacing.sm,
    },
})
