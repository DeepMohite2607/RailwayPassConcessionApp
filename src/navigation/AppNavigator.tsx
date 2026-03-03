import React, { useEffect } from 'react'
import { NavigationContainer, DefaultTheme } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { View, ActivityIndicator, Text, StyleSheet, Platform } from 'react-native'
import { MaterialCommunityIcons } from '@expo/vector-icons'
import { supabase } from '../services/supabase'
import { useAuthStore } from '../context/useAuthStore'
import { WelcomeScreen, StudentLoginScreen, AdminLoginScreen } from '../screens/auth'
import { StudentDashboard, ProfileScreen, EditProfileScreen, ConcessionForm, DigitalIDCard, EventsScreen, ConcessionsListScreen, NoticesScreen } from '../screens/student'
import { AdminDashboard, EventManagementScreen, NoticeManagementScreen } from '../screens/admin'
import FAQScreen from '../screens/student/Faqscreen'
import ContactSupportScreen from '../screens/student/Contactsupportscreen'
import AppearanceScreen from '../screens/student/Appearancescreen'
import { colors, borderRadius, spacing } from '../constants/theme'

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

// Custom dark theme for navigation
const NavigationTheme = {
    ...DefaultTheme,
    dark: true,
    colors: {
        ...DefaultTheme.colors,
        primary: colors.accent,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.surfaceLight,
    },
}

function StudentTabs() {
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
                    borderTopWidth: 0,
                    height: 70,
                    paddingBottom: 10,
                    paddingTop: 10,
                    ...(Platform.OS === 'web' ? {
                        boxShadow: '0 -5px 10px rgba(0,0,0,0.3)',
                    } : {
                        elevation: 20,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: -5 },
                        shadowOpacity: 0.3,
                        shadowRadius: 10,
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
                        <MaterialCommunityIcons name="train" size={48} color={colors.accent} />
                    </View>
                    <Text style={styles.loadingTitle}>PVPPCOE Connect</Text>
                    <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 30 }} />
                </View>
            </View>
        )
    }

    return (
        <NavigationContainer theme={NavigationTheme}>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {!session ? (
                    <>
                        <Stack.Screen name="Welcome" component={WelcomeScreen} />
                        <Stack.Screen name="StudentLogin" component={StudentLoginScreen} />
                        <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
                    </>
                ) : role === 'admin' ? (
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
                            options={{ headerShown: false, presentation: 'modal' }}
                        />
                        <Stack.Screen
                            name="DigitalIDCard"
                            component={DigitalIDCard}
                            options={{ headerShown: false, presentation: 'modal' }}
                        />
                        <Stack.Screen
                            name="Events"
                            component={EventsScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="ConcessionsList"
                            component={ConcessionsListScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="Notices"
                            component={NoticesScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="EditProfile"
                            component={EditProfileScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="FAQScreen"
                            component={FAQScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="ContactSupportScreen"
                            component={ContactSupportScreen}
                            options={{ headerShown: false }}
                        />
                        <Stack.Screen
                            name="AppearanceScreen"
                            component={AppearanceScreen}
                            options={{ headerShown: false }}
                        />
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
        backgroundColor: 'rgba(233, 69, 96, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    loadingTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: colors.textPrimary,
    },
    activeTabIcon: {
        backgroundColor: 'rgba(233, 69, 96, 0.15)',
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
    },
})