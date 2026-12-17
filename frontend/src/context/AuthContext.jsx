// AuthContext.jsx — React context for authentication state
import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { authService, isSupabaseConfigured } from '../services/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Initialize auth state
  useEffect(() => {
    let mounted = true

    const initAuth = async () => {
      try {
        // If Supabase is not configured, check localStorage for mock user
        if (!isSupabaseConfigured) {
          const stored = localStorage.getItem('user')
          if (stored) {
            const userData = JSON.parse(stored)
            setUser(userData)
            try {
              const profileData = JSON.parse(localStorage.getItem('profile') || '{}')
              if (mounted && profileData) setProfile(profileData)
            } catch (e) {
              // Profile might not exist yet
            }
          }
          if (mounted) setLoading(false)
          return
        }

        // Supabase is configured - use real auth
        const session = await authService.getSession()
        if (session?.user) {
          setUser(session.user)
          try {
            const profileData = await authService.getProfile()
            if (mounted) setProfile(profileData)
          } catch (e) {
            // Profile might not exist yet
          }
        }
      } catch (e) {
        console.error('Auth init error:', e)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    initAuth()

    // Listen for auth changes (only if Supabase is configured)
    if (isSupabaseConfigured) {
      const { data: { subscription } } = authService.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          setUser(session.user)
          try {
            const profileData = await authService.getProfile()
            setProfile(profileData)
          } catch (e) {
            // Profile might not exist yet
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null)
          setProfile(null)
        }
      })

      return () => {
        mounted = false
        subscription.unsubscribe()
      }
    }
  }, [])

  const login = useCallback(async (email, password) => {
    if (!isSupabaseConfigured) {
      // Mock login for development
      await new Promise(r => setTimeout(r, 500))
      const userData = { email, name: email.split('@')[0] }
      setUser(userData)
      localStorage.setItem('user', JSON.stringify(userData))
      return { session: { access_token: 'mock' }, user: userData }
    }
    const { session, user } = await authService.login(email, password)
    setUser(user)
    let profileData = null
    try {
      profileData = await authService.getProfile()
      setProfile(profileData)
    } catch (e) {
      // Profile might not exist yet
    }
    return { session, user, hasProfile: !!profileData }
  }, [])

  const register = useCallback(async (email, password, fullName) => {
    if (!isSupabaseConfigured) {
      // Mock register for development
      await new Promise(r => setTimeout(r, 500))
      const userData = { email, name: fullName }
      setUser(userData)
      localStorage.setItem('user', JSON.stringify(userData))
      return { session: { access_token: 'mock' }, user: userData }
    }
    const { session, user } = await authService.register(email, password, fullName)
    if (session?.user) {
      setUser(user)
      // Profile will be created by backend
    }
    return { session, user, hasProfile: false }
  }, [])

  const logout = useCallback(async () => {
    if (!isSupabaseConfigured) {
      localStorage.removeItem('user')
      localStorage.removeItem('profile')
      setUser(null)
      setProfile(null)
      return
    }
    await authService.logout()
    setUser(null)
    setProfile(null)
  }, [])

  const updateProfile = useCallback(async (updates) => {
    if (!isSupabaseConfigured) {
      // Mock update for development
      const updatedProfile = { ...profile, ...updates }
      localStorage.setItem('profile', JSON.stringify(updatedProfile))
      setProfile(updatedProfile)
      return updatedProfile
    }
    const updatedProfile = await authService.updateProfile(updates)
    setProfile(updatedProfile)
    return updatedProfile
  }, [profile])

  const value = {
    user,
    profile,
    loading,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}