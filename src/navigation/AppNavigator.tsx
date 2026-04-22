import React, { useEffect } from 'react'
import { NavigationContainer, DefaultTheme } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { View, ActivityIndicator, Text, StyleSheet, Platform } from 'react-native'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { supabase } from '../services/supabase'
import { useAuthStore } from '../context/useAuthStore'
import { WelcomeScreen, StudentLoginScreen, AdminLoginScreen } from '../screens/auth'
import { StudentDashboard, ProfileScreen, EditProfileScreen, ConcessionForm, DigitalIDCard, EventsScreen, ConcessionsListScreen, NoticesScreen } from '../screens/student'
import { AdminDashboard, EventManagementScreen, NoticeManagementScreen } from '../screens/admin'
import { colors, borderRadius, spacing } from '../constants/theme'
import { isStudentVariant } from '../constants/appVariant'

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

// Custom theme for navigation
const NavigationTheme = {
    ...DefaultTheme,
    dark: false,
    colors: {
        ...DefaultTheme.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.purpleBorder,
    },
}

function StudentTabs() {
    const insets = useSafeAreaInsets()

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarIcon: ({ color, size, focused }) => {
                    let iconName = 'circle'

                    if (route.name === 'Dashboard') {
                        iconName = focused ? 'view-dashboard' : 'view-dashboard-outline'
                    } else if (route.name === 'Profile') {
                        iconName = focused ? 'account-circle' : 'account-circle-outline'
                    }

                    return (
                        <View style={focused ? styles.activeTabIcon : undefined}>
                            <MaterialCommunityIcons name={iconName as any} size={26} color={color} />
                        </View>
                    )
                },
                tabBarActiveTintColor: colors.accent,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopWidth: 1,
                    borderTopColor: colors.border,
                    height: 70 + Math.max(insets.bottom - 4, 0),
                    paddingBottom: Math.max(insets.bottom, 10),
                    paddingTop: 10,
                    marginBottom: Platform.OS === 'android' ? 4 : 0,
                    ...(Platform.OS === 'web' ? {
                        boxShadow: '0 -4px 20px rgba(10,22,40,0.06)',
                    } : {
                        elevation: 15,
                        shadowColor: '#0A1628',
                        shadowOffset: { width: 0, height: -4 },
                        shadowOpacity: 0.08,
                        shadowRadius: 12,
                    })
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
            })}
        >
            <Tab.Screen name="Dashboard" component={StudentDashboard} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    )
}

export default function AppNavigator() {
    const { session, role, setSession, loading, setLoading } = useAuthStore()

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session)
        }).catch((err) => {
            console.error("Supabase connection error", err)
            setLoading(false)
        })

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session)
        })

        return () => subscription.unsubscribe()
    }, [])

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <View style={styles.loadingContent}>
                    <View style={styles.loadingLogo}>
                        <MaterialCommunityIcons name="train" size={48} color={colors.primary} />
                    </View>
                    <Text style={styles.loadingTitle}>PVPPCOE & VA</Text>
                    <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 30 }} />
                </View>
            </View>
        )
    }

    const isAdminSession = role === 'admin'
    if (isStudentVariant && isAdminSession) {
        supabase.auth.signOut().catch(() => {
            // Keep app flow stable even if sign out fails transiently.
        })
    }

    return (
        <NavigationContainer theme={NavigationTheme}>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!session ? (
                    <>
                        <Stack.Screen name="Welcome" component={WelcomeScreen} />
                        <Stack.Screen name="StudentLogin" component={StudentLoginScreen} />
                        {!isStudentVariant && <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />}
                    </>
                ) : isAdminSession && !isStudentVariant ? (
                    <>
                        <Stack.Screen name="AdminApp" component={AdminDashboard} />
                        <Stack.Screen name="EventManagement" component={EventManagementScreen} />
                        <Stack.Screen name="NoticeManagement" component={NoticeManagementScreen} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="StudentApp" component={StudentTabs} />
                        <Stack.Screen
                            name="ConcessionForm"
                            component={ConcessionForm}
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
                        <Stack.Screen
                            name="DigitalIDCard"
                            component={DigitalIDCard}
                            options={{
                                headerShown: false,
                                presentation: 'modal',
                            }}
                        />
                        <Stack.Screen
                            name="Events"
                            component={EventsScreen}
                            options={{
                                headerShown: false,
                            }}
                        />
                        <Stack.Screen
                            name="ConcessionsList"
                            component={ConcessionsListScreen}
                            options={{
                                headerShown: false,
                            }}
                        />
                        <Stack.Screen
                            name="Notices"
                            component={NoticesScreen}
                            options={{
                                headerShown: false,
                            }}
                        />
                        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    )
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.primaryDark,
    },
    loadingContent: {
        alignItems: 'center',
    },
    loadingLogo: {
        width: 100,
        height: 100,
        borderRadius: 30,
        backgroundColor: 'rgba(0, 212, 170, 0.12)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    loadingTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    activeTabIcon: {
        backgroundColor: colors.purpleTint,
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 16,
    },
})
