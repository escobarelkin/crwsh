import { useState, useEffect } from 'react'
import { User as SupabaseUser } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import { User } from '../types/database'

export function useAuth() {
  const [user, setUser] = useState<SupabaseUser | null>(null)
  const [userProfile, setUserProfile] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [sessionChecked, setSessionChecked] = useState(false)

  useEffect(() => {
    // Get initial session and validate it
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Error getting session:', error)
          // Clear any invalid session data
          await supabase.auth.signOut()
          setUser(null)
          setUserProfile(null)
          setLoading(false)
          setSessionChecked(true)
          return
        }

        if (session?.user) {
          // Verify the session is actually valid by making a test request
          const { error: testError } = await supabase.auth.getUser()
          
          if (testError) {
            // Session is invalid, clear it
            console.error('Invalid session detected:', testError)
            await supabase.auth.signOut()
            setUser(null)
            setUserProfile(null)
            setLoading(false)
            setSessionChecked(true)
            return
          }

          // Session is valid, proceed with user setup
          setUser(session.user)
          await fetchUserProfile(session.user.id)
        } else {
          // No session found
          setUser(null)
          setUserProfile(null)
          setLoading(false)
        }
        
        setSessionChecked(true)
      } catch (error) {
        console.error('Error initializing auth:', error)
        setUser(null)
        setUserProfile(null)
        setLoading(false)
        setSessionChecked(true)
      }
    }

    initializeAuth()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          fetchUserProfile(session.user.id)
        } else {
          setUserProfile(null)
          setLoading(false)
        }
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const fetchUserProfile = async (userId: string) => {
    try {
      // First, fetch the base user data
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('id, email, full_name, phone, role_id, workspace_id, is_active, created_at, updated_at, last_login')
        .eq('id', userId)
        .single()

      if (userError) throw userError
      if (!userData) throw new Error('User not found')

      // Then fetch the role data separately
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('id, name, description, created_at')
        .eq('id', userData.role_id)
        .maybeSingle()

      if (roleError) throw roleError

      // Finally fetch the workspace data separately if user has a workspace
      let workspaceData = null
      if (userData.workspace_id) {
        const { data: workspace, error: workspaceError } = await supabase
          .from('workspaces')
          .select('id, name, description, address, phone, email, logo_url, is_active, created_at, updated_at, welcome_message')
          .eq('id', userData.workspace_id)
          .maybeSingle()

        if (workspaceError) throw workspaceError
        workspaceData = workspace
      }

      // Combine all data into the expected format
      const combinedUserProfile = {
        ...userData,
        role: roleData,
        workspace: workspaceData
      }

      setUserProfile(combinedUserProfile)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching user profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  }

  const signOut = async () => {
    try {
      // Always attempt to sign out to clear any residual session data
      const { error } = await supabase.auth.signOut()
      
      // Clear local state regardless of API response
      setUser(null)
      setUserProfile(null)
      
      // These specific errors are not actual failures
      if (error?.message === 'Session from session_id claim in JWT does not exist' || 
          error?.message === 'Invalid session') {
        return { error: null }
      }
      
      return { error }
    } catch (err) {
      // Even if there's an error, clear local state
      setUser(null)
      setUserProfile(null)
      return { error: null }
    }
  }

  return {
    user,
    userProfile,
    loading,
    signIn,
    signOut,
  }
}