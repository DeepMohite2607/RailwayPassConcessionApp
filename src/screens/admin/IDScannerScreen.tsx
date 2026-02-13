import React, { useState } from 'react'
import { StyleSheet, View, TouchableOpacity, StatusBar, Dimensions } from 'react-native'
import { Text, Title, Paragraph, Button, Card, Avatar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { colors, spacing, borderRadius } from '../../constants/theme'

// No expo-camera import here to avoid bundling errors on web

export default function IDScannerScreen() {
    const navigation = useNavigation()
    const [studentData, setStudentData] = useState<any>(null)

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

            <View style={styles.centerContainer}>
                <MaterialCommunityIcons name="cellphone-marker" size={80} color={colors.accent} />
                <Title style={styles.webTitle}>Mobile Feature Only</Title>
                <Paragraph style={styles.webSubtitle}>
                    The ID Scanner requires hardware access that is best supported on the mobile app.
                    Please use the Android or iOS version of Campus Connect to scan Student IDs.
                </Paragraph>
                <Button
                    mode="contained"
                    onPress={() => navigation.goBack()}
                    style={styles.backBtn}
                    buttonColor={colors.accent}
                >
                    Back to Dashboard
                </Button>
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
        padding: spacing.xl,
    },
    webTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: colors.textPrimary,
        marginTop: spacing.lg,
    },
    webSubtitle: {
        textAlign: 'center',
        color: colors.textSecondary,
        marginTop: spacing.sm,
        marginBottom: spacing.xxl,
        lineHeight: 22,
    },
    backBtn: {
        width: '100%',
        borderRadius: borderRadius.md,
    },
})
