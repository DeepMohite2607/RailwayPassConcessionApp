import React, { useState } from 'react'
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native'
import { Text, TextInput, Button, Title, Avatar, Snackbar } from 'react-native-paper'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useNavigation } from '@react-navigation/native'
import { supabase } from '../../services/supabase'
import { useAuthStore } from '../../context/useAuthStore'
import { colors, spacing, borderRadius } from '../../constants/theme'
import { LinearGradient } from 'expo-linear-gradient'

export default function EditProfileScreen() {
    const navigation = useNavigation()
    const { profile, user, refreshProfile } = useAuthStore()
    const [loading, setLoading] = useState(false)
    const [toastVisible, setToastVisible] = useState(false)

    const [fullName, setFullName] = useState(profile?.full_name || '')
    const [rollNumber, setRollNumber] = useState(profile?.roll_number || '')
    const [department, setDepartment] = useState(profile?.department || '')
    const [year, setYear] = useState(profile?.year || '')
    const [homeAddress, setHomeAddress] = useState(profile?.home_address || '')

    async function handleUpdate() {
        if (!fullName || !rollNumber || !department || !year || !homeAddress) {
            Alert.alert('Error', 'Please fill in all fields')
            return
        }

        setLoading(true)
        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    full_name: fullName,
                    roll_number: rollNumber,
                    department: department,
                    year: year,
                    home_address: homeAddress,
                })
                .eq('id', user?.id)

            if (error) {
                console.error('Supabase update error:', error)
                throw error
            }

            // Correctly refresh the global profile state
            await refreshProfile()

            setToastVisible(true)
            setTimeout(() => {
                navigation.goBack()
            }, 1500)
        } catch (e: any) {
            Alert.alert('Update Failed', e.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={[colors.primaryDark, colors.primary]} style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#fff" />
                </TouchableOpacity>
                <Title style={styles.headerTitle}>Edit Profile</Title>
                <View style={{ width: 24 }} />
            </LinearGradient>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.avatarContainer}>
                        <Avatar.Text
                            size={80}
                            label={(fullName || 'U').charAt(0).toUpperCase()}
                            style={styles.avatar}
                        />
                        <Text style={styles.emailText}>{user?.email}</Text>
                    </View>

                    <TextInput
                        label="Full Name"
                        value={fullName}
                        onChangeText={setFullName}
                        mode="outlined"
                        style={styles.input}
                        outlineColor={colors.surfaceLight}
                        activeOutlineColor={colors.accent}
                    />
                    <View style={styles.row}>
                        <TextInput
                            label="ID Number"
                            value={rollNumber}
                            onChangeText={setRollNumber}
                            mode="outlined"
                            style={[styles.input, { flex: 1, marginRight: 8 }]}
                            outlineColor={colors.surfaceLight}
                            activeOutlineColor={colors.accent}
                        />
                        <TextInput
                            label="Year"
                            value={year}
                            onChangeText={setYear}
                            mode="outlined"
                            style={[styles.input, { flex: 1 }]}
                            outlineColor={colors.surfaceLight}
                            activeOutlineColor={colors.accent}
                        />
                    </View>
                    <TextInput
                        label="Department"
                        value={department}
                        onChangeText={setDepartment}
                        mode="outlined"
                        style={styles.input}
                        outlineColor={colors.surfaceLight}
                        activeOutlineColor={colors.accent}
                    />
                    <TextInput
                        label="Home Address"
                        value={homeAddress}
                        onChangeText={setHomeAddress}
                        mode="outlined"
                        multiline
                        numberOfLines={3}
                        style={styles.input}
                        outlineColor={colors.surfaceLight}
                        activeOutlineColor={colors.accent}
                    />

                    <Button
                        mode="contained"
                        onPress={handleUpdate}
                        loading={loading}
                        disabled={loading}
                        style={styles.button}
                        buttonColor={colors.accent}
                    >
                        Save Changes
                    </Button>
                </ScrollView>
            </KeyboardAvoidingView>

            <Snackbar
                visible={toastVisible}
                onDismiss={() => setToastVisible(false)}
                duration={2000}
                style={[styles.snackbar, { backgroundColor: colors.success }]}
            >
                Profile updated successfully!
            </Snackbar>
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
        paddingBottom: 20,
        paddingHorizontal: spacing.lg,
    },
    headerTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    backButton: {
        padding: 4,
    },
    scrollContent: {
        padding: spacing.lg,
    },
    avatarContainer: {
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    avatar: {
        backgroundColor: colors.accent,
        marginBottom: spacing.sm,
    },
    emailText: {
        color: colors.textSecondary,
        fontSize: 14,
    },
    formCard: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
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
    input: {
        marginBottom: spacing.md,
        backgroundColor: colors.surface,
    },
    row: {
        flexDirection: 'row',
    },
    button: {
        marginTop: spacing.lg,
        paddingVertical: 6,
        borderRadius: borderRadius.md,
    },
    snackbar: {
        backgroundColor: colors.success,
        marginBottom: spacing.lg,
    },
})
