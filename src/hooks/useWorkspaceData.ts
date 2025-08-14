import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { WorkspaceData, WorkspaceStat, WorkspaceActivity, WorkspaceContent } from '../types/workspace'

export function useWorkspaceData(workspaceId: string | null) {
  const [data, setData] = useState<WorkspaceData>({
    stats: [],
    activities: [],
    content: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!workspaceId) {
      setLoading(false)
      return
    }

    fetchWorkspaceData()
    setupRealtimeSubscriptions()

    return () => {
      // Cleanup subscriptions
      supabase.removeAllChannels()
    }
  }, [workspaceId])

  const fetchWorkspaceData = async () => {
    if (!workspaceId) return

    try {
      setLoading(true)
      setError(null)

      // Fetch stats
      const { data: stats, error: statsError } = await supabase
        .from('workspace_stats')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('date', new Date().toISOString().split('T')[0])
        .order('created_at', { ascending: false })

      if (statsError) throw statsError

      // Fetch activities with user info
      const { data: activities, error: activitiesError } = await supabase
        .from('workspace_activities')
        .select(`
          *,
          user:users(full_name, email)
        `)
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(10)

      if (activitiesError) throw activitiesError

      // Fetch content
      const { data: content, error: contentError } = await supabase
        .from('workspace_content')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('is_active', true)
        .order('created_at', { ascending: false })

      if (contentError) throw contentError

      setData({
        stats: stats || [],
        activities: activities || [],
        content: content || []
      })
    } catch (err) {
      console.error('Error fetching workspace data:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const setupRealtimeSubscriptions = () => {
    if (!workspaceId) return

    // Subscribe to stats changes
    const statsChannel = supabase
      .channel('workspace_stats_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspace_stats',
          filter: `workspace_id=eq.${workspaceId}`
        },
        (payload) => {
          console.log('Stats change received:', payload)
          fetchWorkspaceData() // Refetch all data for simplicity
        }
      )
      .subscribe()

    // Subscribe to activities changes
    const activitiesChannel = supabase
      .channel('workspace_activities_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspace_activities',
          filter: `workspace_id=eq.${workspaceId}`
        },
        (payload) => {
          console.log('Activities change received:', payload)
          fetchWorkspaceData()
        }
      )
      .subscribe()

    // Subscribe to content changes
    const contentChannel = supabase
      .channel('workspace_content_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspace_content',
          filter: `workspace_id=eq.${workspaceId}`
        },
        (payload) => {
          console.log('Content change received:', payload)
          fetchWorkspaceData()
        }
      )
      .subscribe()
  }

  const addActivity = async (action: string, description: string, metadata: Record<string, any> = {}) => {
    if (!workspaceId) return

    try {
      const { error } = await supabase
        .from('workspace_activities')
        .insert({
          workspace_id: workspaceId,
          user_id: (await supabase.auth.getUser()).data.user?.id,
          action,
          description,
          metadata
        })

      if (error) throw error
    } catch (err) {
      console.error('Error adding activity:', err)
    }
  }

  return {
    data,
    loading,
    error,
    refetch: fetchWorkspaceData,
    addActivity
  }
}