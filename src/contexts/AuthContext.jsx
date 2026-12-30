import { createContext, useContext, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const AuthContext = createContext(null)
const GUEST_KEY = 'cybershield_guest_mode'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isGuest, setIsGuest] = useState(() => {
    try {
      return localStorage.getItem(GUEST_KEY) === 'true'
    } catch {
      return false
    }
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null)
      if (nextSession) {
        setIsGuest(false)
        try {
          localStorage.removeItem(GUEST_KEY)
        } catch {}
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  const signUp = async (email, password) => {
    if (!supabase) return { error: new Error('Supabase is not configured yet.') }
    return supabase.auth.signUp({ email, password })
  }

  const signIn = async (email, password) => {
    if (!supabase) return { error: new Error('Supabase is not configured yet.') }
    return supabase.auth.signInWithPassword({ email, password })
  }

  const resetPassword = async (email) => {
    if (!supabase) return { error: new Error('Supabase is not configured yet.') }
    return supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin
    })
  }

  const signOut = async () => {
    setIsGuest(false)
    try {
      localStorage.removeItem(GUEST_KEY)
    } catch {}
    if (!supabase) return { error: null }
    return supabase.auth.signOut()
  }

  const continueAsGuest = () => {
    setIsGuest(true)
    try {
      localStorage.setItem(GUEST_KEY, 'true')
    } catch {}
  }

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        session,
        isGuest,
        loading,
        isSupabaseConfigured,
        signUp,
        signIn,
        resetPassword,
        signOut,
        continueAsGuest
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}