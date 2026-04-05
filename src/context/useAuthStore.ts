import { create } from 'zustand'
import { Session, User } from '@supabase/supabase-js'
import { Platform, Alert } from 'react-native'
import { supabase } from '../services/supabase'
import { Profile, Role } from '../types'

interface AuthState {
    session: Session | null
    user: User | null
    profile: Profile | null
    role: Role | null
    loading: boolean
    isGuest: boolean
    setSession: (session: Session | null) => Promise<void>
    setLoading: (loading: boolean) => void
    signOut: () => Promise<void>
    signInAsGuest: () => void
    refreshProfile: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
    session: null,
    user: null,
    profile: null,
    role: null,
    loading: true,
    isGuest: false,
    setSession: async (session) => {
        set({ session, user: session?.user ?? null, loading: true })

        if (session?.user) {
            try {
                // Fetch profile from 'profiles' table matching your schema
                const { data, error } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single()

                if (data) {
                    const fetchedRole = (data.role as Role) || 'student'
                    
                    if (fetchedRole === 'admin' && Platform.OS !== 'web') {
                        await supabase.auth.signOut()
                        if (Platform.OS === 'android' || Platform.OS === 'ios') Alert.alert('Access Denied', 'Administrator portal is only available on Web.')
                        set({ session: null, user: null, profile: null, role: null, loading: false })
                        return
                    }
                    
                    if (fetchedRole !== 'admin' && Platform.OS === 'web') {
                        await supabase.auth.signOut()
                        if (typeof window !== 'undefined') window.alert('Access Denied: Student portal is only available on Mobile app.')
                        set({ session: null, user: null, profile: null, role: null, loading: false })
                        return
                    }

                    set({
                        profile: data as Profile,
                        role: fetchedRole,
                        loading: false
                    })
                } else {
                    // If no profile exists, default to student role
                    console.log('No profile found for user', error)
                    
                    if (Platform.OS === 'web') {
                        await supabase.auth.signOut()
                        if (typeof window !== 'undefined') window.alert('Access Denied: Student portal is only available on Mobile app.')
                        set({ session: null, user: null, profile: null, role: null, loading: false })
                        return
                    }
                    
                    set({ profile: null, role: 'student', loading: false })
                }
            } catch (e) {
                console.error('Error fetching profile:', e)
                
                if (Platform.OS === 'web') {
                    await supabase.auth.signOut()
                    set({ session: null, user: null, profile: null, role: null, loading: false })
                    return
                }
                
                set({ profile: null, role: 'student', loading: false })
            }
        } else {
            set({ profile: null, role: null, loading: false })
        }
    },
    setLoading: (loading) => set({ loading }),
    signInAsGuest: () => {
        const guestUser = {
            id: 'guest',
            email: 'guest@example.com',
            app_metadata: {},
            user_metadata: {},
            aud: 'authenticated',
            created_at: new Date().toISOString()
        } as User

        const guestSession = {
            access_token: 'guest-token',
            refresh_token: 'guest-refresh',
            expires_in: 3600,
            token_type: 'bearer',
            user: guestUser
        } as Session

        // Mock profile for guest matching your schema
        const guestProfile: Profile = {
            id: 'guest',
            email: 'guest@example.com',
            role: 'student',
            full_name: 'Guest User',
            roll_number: 'DEMO-001',
            department: 'Computer Science',
            year: '2026',
            nearest_station: 'Andheri'
        }

        set({
            session: guestSession,
            user: guestUser,
            profile: guestProfile,
            role: 'student',
            loading: false,
            isGuest: true
        })
    },
    signOut: async () => {
        const { isGuest } = get()
        if (!isGuest) {
            await supabase.auth.signOut()
        }
        set({ session: null, user: null, profile: null, role: null, isGuest: false })
    },
    refreshProfile: async () => {
        const { session } = get()
        if (session?.user) {
            try {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single()

                if (data) {
                    set({
                        profile: data as Profile,
                        role: (data.role as Role) || 'student',
                    })
                }
            } catch (e) {
                console.error('Error refreshing profile:', e)
            }
        }
    }
}))
