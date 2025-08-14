import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Workspace } from '../types/database'
import { useAuth } from './useAuth'

export function useWorkspaceSelector(currentWorkspaceId: string | null) {
  const { userProfile } = useAuth()
  const [availableWorkspaces, setAvailableWorkspaces] = useState<Workspace[]>([])
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(currentWorkspaceId)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAvailableWorkspaces()
  }, [userProfile])

  useEffect(() => {
    setSelectedWorkspaceId(currentWorkspaceId)
  }, [currentWorkspaceId])

  const fetchAvailableWorkspaces = async () => {
    if (!userProfile) {
      setAvailableWorkspaces([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      
      // Only show workspaces the user is assigned to
      // For admin and employee roles, they can only access their assigned workspace
      const workspaces: Workspace[] = []
      
      if (userProfile.workspace) {
        workspaces.push(userProfile.workspace)
      }

      setAvailableWorkspaces(workspaces)
    } catch (err) {
      console.error('Error fetching workspaces:', err)
      setAvailableWorkspaces([])
    } finally {
      setLoading(false)
    }
  }

  const switchWorkspace = async (workspaceId: string) => {
    // Prevent switching to workspaces the user doesn't have access to
    const hasAccess = availableWorkspaces.some(ws => ws.id === workspaceId)
    if (!hasAccess) {
      console.error('User does not have access to this workspace')
      return false
    }

    try {
      // Update user's workspace_id in the database
      const { error } = await supabase
        .from('users')
        .update({ workspace_id: workspaceId })
        .eq('id', (await supabase.auth.getUser()).data.user?.id)

      if (error) throw error
      
      setSelectedWorkspaceId(workspaceId)
      return true
    } catch (err) {
      console.error('Error switching workspace:', err)
      return false
    }
  }

  return {
    availableWorkspaces,
    selectedWorkspaceId,
    loading,
    switchWorkspace,
    refetch: fetchAvailableWorkspaces
  }
}