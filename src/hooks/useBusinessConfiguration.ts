import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { BusinessConfiguration, WorkspaceBusinessHours, WorkspaceService, WorkspaceWashPoint } from '../types/business'

export function useBusinessConfiguration(workspaceId: string | null) {
  const [data, setData] = useState<BusinessConfiguration>({
    businessHours: [],
    services: [],
    washPoints: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!workspaceId) {
      setLoading(false)
      return
    }

    fetchBusinessConfiguration()
  }, [workspaceId])

  const fetchBusinessConfiguration = async () => {
    if (!workspaceId) return

    try {
      setLoading(true)
      setError(null)

      // Fetch business hours
      const { data: businessHours, error: hoursError } = await supabase
        .from('workspace_business_hours')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('day_of_week')

      if (hoursError) throw hoursError

      // Fetch services
      const { data: services, error: servicesError } = await supabase
        .from('workspace_services')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('is_active', true)
        .order('name')

      if (servicesError) throw servicesError

      // Fetch wash points with their services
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

      // Transform wash points data to include services
      const transformedWashPoints = washPoints?.map(wp => ({
        ...wp,
        services: wp.wash_point_services?.map((wps: any) => wps.workspace_services) || []
      })) || []

      setData({
        businessHours: businessHours || [],
        services: services || [],
        washPoints: transformedWashPoints
      })
    } catch (err) {
      console.error('Error fetching business configuration:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const updateWorkspaceWelcomeMessage = async (message: string) => {
    if (!workspaceId) return false

    try {
      console.log('Actualizando mensaje en workspace:', workspaceId, 'con mensaje:', message)
      
      const { error } = await supabase
        .from('workspaces')
        .update({ welcome_message: message })
        .eq('id', workspaceId)

      if (error) {
        console.error('Error de Supabase al actualizar mensaje:', error)
        throw error
      }
      
      console.log('Mensaje actualizado exitosamente')
      
      // NO refrescar toda la configuración, solo actualizar localmente
      // await fetchBusinessConfiguration()
      
      return true
    } catch (err) {
      console.error('Error updating welcome message:', err)
      return false
    }
  }

  const updateWorkspaceAddress = async (address: string) => {
    if (!workspaceId) return false

    try {
      const { error } = await supabase
        .from('workspaces')
        .update({ address })
        .eq('id', workspaceId)

      if (error) throw error
      
      // Refresh data after successful update
      await fetchBusinessConfiguration()
      return true
    } catch (err) {
      console.error('Error updating address:', err)
      return false
    }
  }

  const saveBusinessHours = async (hours: Partial<WorkspaceBusinessHours>) => {
    if (!workspaceId) return false

    try {
      const { error } = await supabase
        .from('workspace_business_hours')
        .upsert({
          ...hours,
          workspace_id: workspaceId
        })

      if (error) throw error
      await fetchBusinessConfiguration()
      return true
    } catch (err) {
      console.error('Error saving business hours:', err)
      return false
    }
  }

  const saveService = async (service: Partial<WorkspaceService>) => {
    if (!workspaceId) return false

    try {
      const { error } = await supabase
        .from('workspace_services')
        .upsert({
          ...service,
          workspace_id: workspaceId
        })

      if (error) throw error
      
      // Force refresh data from database
      await fetchBusinessConfiguration()
      
      return true
    } catch (err) {
      console.error('Error saving service:', err)
      return false
    }
  }

  const deleteService = async (serviceId: string) => {
    try {
      const { error } = await supabase
        .from('workspace_services')
        .delete()
        .eq('id', serviceId)

      if (error) throw error
      
      // Force refresh data from database
      await fetchBusinessConfiguration()
      
      return true
    } catch (err) {
      console.error('Error deleting service:', err)
      return false
    }
  }

  const saveWashPoint = async (washPoint: Partial<WorkspaceWashPoint>, serviceIds: string[] = []) => {
    if (!workspaceId) return false

    try {
      // Save wash point
      const { data: savedWashPoint, error: washPointError } = await supabase
        .from('workspace_wash_points')
        .upsert({
          ...washPoint,
          workspace_id: workspaceId
        })
        .select()
        .single()

      if (washPointError) throw washPointError

      // Update services for this wash point
      if (savedWashPoint) {
        // Delete existing services
        await supabase
          .from('wash_point_services')
          .delete()
          .eq('wash_point_id', savedWashPoint.id)

        // Add new services
        if (serviceIds.length > 0) {
          const washPointServices = serviceIds.map(serviceId => ({
            wash_point_id: savedWashPoint.id,
            service_id: serviceId
          }))

          const { error: servicesError } = await supabase
            .from('wash_point_services')
            .insert(washPointServices)

          if (servicesError) throw servicesError
        }
      }

      // Force refresh data from database
      await fetchBusinessConfiguration()
      
      return true
    } catch (err) {
      console.error('Error saving wash point:', err)
      return false
    }
  }

  const deleteWashPoint = async (washPointId: string) => {
    try {
      const { error } = await supabase
        .from('workspace_wash_points')
        .delete()
        .eq('id', washPointId)

      if (error) throw error
      
      // Force refresh data from database
      await fetchBusinessConfiguration()
      
      return true
    } catch (err) {
      console.error('Error deleting wash point:', err)
      return false
    }
  }

  return {
    data,
    loading,
    error,
    refetch: fetchBusinessConfiguration,
    updateWorkspaceWelcomeMessage,
    updateWorkspaceAddress,
    saveBusinessHours,
    saveService,
    deleteService,
    saveWashPoint,
    deleteWashPoint
  }
}