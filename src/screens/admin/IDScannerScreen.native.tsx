import React, { useState, useEffect } from 'react'
import { StyleSheet, View, TouchableOpacity, StatusBar, Alert, Dimensions, Platform } from 'react-native'
import { Text, Title, Paragraph, Button, ActivityIndicator, Card, Avatar } from 'react-native-paper'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { colors, spacing, borderRadius } from '../../constants/theme'

const { width, height } = Dimensions.get('window')

export default function IDScannerScreen() {
    const navigation = useNavigation()
    const [permission, requestPermission] = useCameraPermissions()
    const [scanned, setScanned] = useState(false)
    const [studentData, setStudentData] = useState<any>(null)

    if (!permission) {
        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator color={colors.accent} />
            </View>
        )
    }

    if (Platform.OS === 'web' && typeof window !== 'undefined' && !window.navigator.mediaDevices) {
        return (
            <View style={styles.centerContainer}>
                <MaterialCommunityIcons name="shield-alert-outline" size={64} color={colors.error} />
                <Text style={styles.permissionText}>
                    Camera access requires a secure connection (HTTPS or localhost).
                </Text>
                <Button mode="outlined" onPress={() => navigation.goBack()} textColor={colors.textPrimary}>
                    Go Back
                </Button>
            </View>
        )
    }

    if (!permission.granted) {
        return (
            <View style={styles.centerContainer}>
                <MaterialCommunityIcons name="camera-off" size={64} color={colors.textMuted} />
                <Text style={styles.permissionText}>We need your permission to show the camera</Text>
                <Button mode="contained" onPress={requestPermission} style={styles.permissionBtn} buttonColor={colors.accent}>
                    Grant Permission
                </Button>
            </View>
        )
    }

    const handleBarCodeScanned = ({ data }: { data: string }) => {
        setScanned(true)
        try {
            const parsedData = JSON.parse(data)
            if (parsedData.college === 'PVPPCOE') {
                setStudentData(parsedData)
            } else {
                Alert.alert('Invalid QR', 'This QR code is not from PVPPCOE', [{ text: 'OK', onPress: () => setScanned(false) }])
            }
        } catch (e) {
            Alert.alert('Error', 'Invalid QR Code Format', [{ text: 'OK', onPress: () => setScanned(false) }])
        }
    }

    const resetScanner = () => {
        setScanned(false)
        setStudentData(null)
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color={colors.textPrimary} />
                </TouchableOpacity>
                <Title style={styles.headerTitle}>Verify Student ID</Title>
                <View style={{ width: 24 }} />
            </View>

            {!studentData ? (
                <View style={styles.cameraContainer}>
                    <CameraView
                        style={styles.camera}
                        facing="back"
                        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                        barcodeScannerSettings={{
                            barcodeTypes: ['qr'],
                        }}
                    >
                        <View style={styles.overlay}>
                            <View style={styles.unfocusedContainer}></View>
                            <View style={styles.middleContainer}>
                                <View style={styles.unfocusedContainer}></View>
                                <View style={styles.focusedContainer}>
                                    <View style={styles.cornerTopLeft} />
                                    <View style={styles.cornerTopRight} />
                                    <View style={styles.cornerBottomLeft} />
                                    <View style={styles.cornerBottomRight} />
                                </View>
                                <View style={styles.unfocusedContainer}></View>
                            </View>
                            <View style={styles.unfocusedContainer}>
                                <Text style={styles.scanText}>Align QR code within the frame</Text>
                            </View>
                        </View>
                    </CameraView>
                </View>
            ) : (
                <View style={styles.resultContainer}>
                    <Card style={styles.resultCard}>
                        <Card.Content style={styles.cardContent}>
                            <Avatar.Text
                                size={80}
                                label={studentData.name?.charAt(0) || 'S'}
                                style={[styles.avatar, { backgroundColor: colors.accent }]}
                            />
                            <Title style={styles.studentName}>{studentData.name}</Title>
                            <View style={styles.verificationBadge}>
                                <MaterialCommunityIcons name="check-decagram" size={20} color={colors.success} />
                                <Text style={styles.verificationText}>VERIFIED PVPPCOE STUDENT</Text>
                            </View>

                            <View style={styles.infoList}>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Roll Number</Text>
                                    <Text style={styles.infoValue}>{studentData.roll}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Department</Text>
                                    <Text style={styles.infoValue}>{studentData.dept}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Internal ID</Text>
                                    <Text style={styles.infoValueSmall}>{studentData.id}</Text>
                                </View>
                            </View>

                            <Button
                                mode="contained"
                                onPress={resetScanner}
                                style={styles.scanAgainBtn}
                                buttonColor={colors.primaryLight}
                            >
                                Scan Another
                            </Button>
                        </Card.Content>
                    </Card>
                </View>
            )}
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
        zIndex: 10,
    },
    backButton: {
        padding: spacing.xs,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.background,
        padding: spacing.xl,
    },
    permissionText: {
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: spacing.lg,
        marginBottom: spacing.xl,
        fontSize: 16,
    },
    permissionBtn: {
        borderRadius: borderRadius.md,
    },
    cameraContainer: {
        flex: 1,
        overflow: 'hidden',
    },
    camera: {
        flex: 1,
    },
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    unfocusedContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    middleContainer: {
        flexDirection: 'row',
        height: 250,
    },
    focusedContainer: {
        width: 250,
        height: 250,
        backgroundColor: 'transparent',
    },
    scanText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
    },
    cornerTopLeft: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: 40,
        height: 40,
        borderTopWidth: 5,
        borderLeftWidth: 5,
        borderColor: colors.accent,
    },
    cornerTopRight: {
        position: 'absolute',
        top: 0,
        right: 0,
        width: 40,
        height: 40,
        borderTopWidth: 5,
        borderRightWidth: 5,
        borderColor: colors.accent,
    },
    cornerBottomLeft: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: 40,
        height: 40,
        borderBottomWidth: 5,
        borderLeftWidth: 5,
        borderColor: colors.accent,
    },
    cornerBottomRight: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 40,
        height: 40,
        borderBottomWidth: 5,
        borderRightWidth: 5,
        borderColor: colors.accent,
    },
    resultContainer: {
        flex: 1,
        padding: spacing.xl,
        justifyContent: 'center',
    },
    resultCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        elevation: 8,
    },
    cardContent: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
    },
    avatar: {
        marginBottom: spacing.lg,
        elevation: 4,
    },
    studentName: {
        fontSize: 24,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginBottom: spacing.xs,
    },
    verificationBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,200,83,0.1)',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
        marginBottom: spacing.xl,
    },
    verificationText: {
        color: colors.success,
        fontSize: 12,
        fontWeight: 'bold',
        marginLeft: spacing.xs,
    },
    infoList: {
        width: '100%',
        marginBottom: spacing.xl,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: spacing.md,
        borderBottomWidth: 1,
        borderBottomColor: colors.surfaceLight,
    },
    infoLabel: {
        color: colors.textMuted,
        fontSize: 14,
    },
    infoValue: {
        color: colors.textPrimary,
        fontWeight: 'bold',
        fontSize: 16,
    },
    infoValueSmall: {
        color: colors.textMuted,
        fontSize: 10,
    },
    scanAgainBtn: {
        width: '100%',
        borderRadius: borderRadius.md,
        paddingVertical: 4,
    },
})
