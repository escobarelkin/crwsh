import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Appointment, AppointmentStatus } from '../types/appointment'
import { AppointmentWithDetails } from '../types/employee'

interface UseAppointmentsOptions {
  workspaceId: string | null
  date?: string // YYYY-MM-DD format, defaults to today
  status?: AppointmentStatus
  employeeId?: string
}

export function useAppointments(options: UseAppointmentsOptions) {
  const { workspaceId, date, status, employeeId } = options
  const [appointments, setAppointments] = useState<AppointmentWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!workspaceId) {
      setAppointments([])
      setLoading(false)
      return
    }

    fetchAppointments()
    setupRealtimeSubscription()

    return () => {
      supabase.removeAllChannels()
    }
  }, [workspaceId, date, status, employeeId])

  const fetchAppointments = async () => {
    if (!workspaceId) return

    try {
      setLoading(true)
      setError(null)

      let query = supabase
        .from('appointments')
        .select(`
          *,
          workspace:workspaces(name, address, phone),
          service:workspace_services(name, price, duration_minutes),
          wash_point:workspace_wash_points(name),
          assigned_employee:users(full_name, phone)
        `)
        .eq('workspace_id', workspaceId)
        .order('appointment_date', { ascending: true })
        .order('appointment_time', { ascending: true })

      // Apply date filter (default to today)
      const filterDate = date || new Date().toISOString().split('T')[0]
      query = query.eq('appointment_date', filterDate)

      // Apply status filter if provided
      if (status) {
        query = query.eq('status', status)
      }

      // Apply employee filter if provided
      if (employeeId) {
        query = query.eq('assigned_employee_id', employeeId)
      }

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError

      // Transform data to match AppointmentWithDetails interface
      const transformedData: AppointmentWithDetails[] = (data || []).map(apt => ({
        ...apt,
        workspace_name: apt.workspace?.name || '',
        workspace_address: apt.workspace?.address,
        workspace_phone: apt.workspace?.phone,
        service_name: apt.service?.name || '',
        service_price: apt.service?.price || 0,
        service_duration: apt.service?.duration_minutes || 0,
        wash_point_name: apt.wash_point?.name || '',
        assigned_employee_name: apt.assigned_employee?.full_name,
        assigned_employee_phone: apt.assigned_employee?.phone
      }))

      setAppointments(transformedData)
    } catch (err) {
      console.error('Error fetching appointments:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const setupRealtimeSubscription = () => {
    if (!workspaceId) return

    const channel = supabase
      .channel('appointments_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `workspace_id=eq.${workspaceId}`
        },
        () => {
          fetchAppointments()
        }
      )
      .subscribe()
  }

  const updateAppointmentStatus = async (appointmentId: string, newStatus: AppointmentStatus) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', appointmentId)

      if (error) throw error
      
      // Refresh appointments after update
      await fetchAppointments()
      return true
    } catch (err) {
      console.error('Error updating appointment status:', err)
      setError(err instanceof Error ? err.message : 'Error actualizando estado')
      return false
    }
  }

  const assignEmployee = async (appointmentId: string, employeeId: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ 
          assigned_employee_id: employeeId,
          status: 'assigned',
          updated_at: new Date().toISOString()
        })
        .eq('id', appointmentId)

      if (error) throw error
      
      // Refresh appointments after assignment
      await fetchAppointments()
      return true
    } catch (err) {
      console.error('Error assigning employee:', err)
      setError(err instanceof Error ? err.message : 'Error asignando empleado')
      return false
    }
  }

  const getAppointmentsByStatus = () => {
    return appointments.reduce((acc, apt) => {
      if (!acc[apt.status]) {
        acc[apt.status] = []
      }
      acc[apt.status].push(apt)
      return acc
    }, {} as Record<AppointmentStatus, AppointmentWithDetails[]>)
  }

  const getStatusCounts = () => {
    return appointments.reduce((acc, apt) => {
      acc[apt.status] = (acc[apt.status] || 0) + 1
      return acc
    }, {} as Record<AppointmentStatus, number>)
  }

  return {
    appointments,
    loading,
    error,
    updateAppointmentStatus,
    assignEmployee,
    getAppointmentsByStatus,
    getStatusCounts,
    refetch: fetchAppointments
  }
}