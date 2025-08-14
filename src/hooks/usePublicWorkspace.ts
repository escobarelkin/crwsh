import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Workspace } from '../types/database'
import { WorkspaceService, WorkspaceWashPoint, WorkspaceBusinessHours } from '../types/business'

export interface PublicWorkspaceData {
  workspace: Workspace | null
  services: WorkspaceService[]
  washPoints: WorkspaceWashPoint[]
  businessHours: WorkspaceBusinessHours[]
}

export function usePublicWorkspace(workspaceId: string | null) {
  const [data, setData] = useState<PublicWorkspaceData>({
    workspace: null,
    services: [],
    washPoints: [],
    businessHours: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!workspaceId) {
      setLoading(false)
      return
    }

    fetchPublicWorkspaceData()
  }, [workspaceId])

  const fetchPublicWorkspaceData = async () => {
    if (!workspaceId) return

    try {
      setLoading(true)
      setError(null)

      // Fetch workspace info
      const { data: workspace, error: workspaceError } = await supabase
        .from('workspaces')
        .select('*')
        .eq('id', workspaceId)
        .eq('is_active', true)
        .maybeSingle()


      if (workspaceError) throw workspaceError
      if (!workspace) throw new Error('Workspace no encontrado o inactivo')

      // Fetch active services
      const { data: services, error: servicesError } = await supabase
        .from('workspace_services')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('is_active', true)
        .order('name')


      if (servicesError) throw servicesError

      // Fetch active wash points with their services
      const { data: washPoints, error: washPointsError } = await supabase
        .from('workspace_wash_points')
        .select(`
          *,
          wash_point_services(
            service_id,
            workspace_services(*)
          )
        `)
        .eq('workspace_id', workspaceId)
        .eq('is_active', true)
        .order('name')


      if (washPointsError) throw washPointsError

      // Transform wash points data
      const transformedWashPoints = washPoints?.map(wp => ({
        ...wp,
        services: wp.wash_point_services?.map((wps: any) => wps.workspace_services).filter(Boolean) || []
      })) || []


      // Fetch business hours
      const { data: businessHours, error: hoursError } = await supabase
        .from('workspace_business_hours')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('day_of_week')


      if (hoursError) throw hoursError


      setData({
        workspace,
        services: services || [],
        washPoints: transformedWashPoints,
        businessHours: businessHours || []
      })
    } catch (err) {
      console.error('Error fetching workspace data:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  return {
    data,
    loading,
    error,
    refetch: fetchPublicWorkspaceData
  }
}