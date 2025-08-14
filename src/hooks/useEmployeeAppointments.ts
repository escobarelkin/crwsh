import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { AppointmentStatus } from '../types/appointment'
import { AppointmentWithDetails } from '../types/employee'

interface UseEmployeeAppointmentsOptions {
  employeeId: string | null
  workspaceId: string | null
  selectedDate: string
}

export function useEmployeeAppointments(options: UseEmployeeAppointmentsOptions) {
  const { employeeId, workspaceId, selectedDate } = options
  const [assignedAppointments, setAssignedAppointments] = useState<AppointmentWithDetails[]>([])
  const [availableAppointments, setAvailableAppointments] = useState<AppointmentWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!employeeId || !workspaceId) {
      setAssignedAppointments([])
      setAvailableAppointments([])
      setLoading(false)
      return
    }

    fetchAppointments()
    setupRealtimeSubscription()

    return () => {
      supabase.removeAllChannels()
    }
  }, [employeeId, workspaceId, selectedDate])

  const fetchAppointments = async () => {
    if (!employeeId || !workspaceId) return

    try {
      setLoading(true)
      setError(null)


      // Fetch appointments assigned to this employee
      const { data: assigned, error: assignedError } = await supabase
        .from('appointments')
        .select(`
          *,
          workspace:workspaces(name, address, phone),
          service:workspace_services(name, price, duration_minutes),
          wash_point:workspace_wash_points(name),
          assigned_employee:users(full_name, phone)
        `)
        .eq('workspace_id', workspaceId)
        .eq('appointment_date', selectedDate)
        .eq('assigned_employee_id', employeeId)
        .in('status', ['assigned', 'in_progress', 'completed', 'paid'])
        .order('appointment_time', { ascending: true })

      if (assignedError) throw assignedError

      // Fetch available appointments (not assigned to anyone and ready to be taken)
      // Only request_received and confirmed status are available for taking
      const { data: available, error: availableError } = await supabase
        .from('appointments')
        .select(`
          *,
          workspace:workspaces(name, address, phone),
          service:workspace_services(name, price, duration_minutes),
          wash_point:workspace_wash_points(name),
          assigned_employee:users(full_name, phone)
        `)
        .eq('workspace_id', workspaceId)
        .eq('appointment_date', selectedDate)
        .is('assigned_employee_id', null)
        .in('status', ['request_received', 'confirmed'])
        .order('appointment_time', { ascending: true })

      if (availableError) throw availableError


      // Transform data to match AppointmentWithDetails interface
      const transformAppointments = (appointments: any[]): AppointmentWithDetails[] => {
        return appointments.map(apt => ({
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
      }

      setAssignedAppointments(transformAppointments(assigned || []))
      setAvailableAppointments(transformAppointments(available || []))


    } catch (err) {
      console.error('Error fetching employee appointments:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const setupRealtimeSubscription = () => {
    if (!workspaceId) return


    const channel = supabase
      .channel('employee_appointments_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'appointments',
          filter: `workspace_id=eq.${workspaceId}`
        },
        (payload) => {
          fetchAppointments()
        }
      )
      .subscribe()
  }

  const takeAppointment = async (appointmentId: string) => {
    if (!employeeId) return false

    try {

      // Update appointment with employee assignment
      const { error } = await supabase
        .from('appointments')
        .update({ 
          assigned_employee_id: employeeId,
          status: 'assigned',
          updated_at: new Date().toISOString()
        })
        .eq('id', appointmentId)
        .is('assigned_employee_id', null) // Only if not already assigned

      if (error) throw error
      
      // Refresh appointments after taking one
      await fetchAppointments()
      return true
    } catch (err) {
      console.error('Error taking appointment:', err)
      setError(err instanceof Error ? err.message : 'Error tomando la cita')
      return false
    }
  }

  const updateAppointmentStatus = async (appointmentId: string, newStatus: AppointmentStatus) => {
    if (!employeeId) return false

    try {

      // First, let's verify the current state of the appointment
      const { data: beforeUpdate, error: beforeError } = await supabase
        .from('appointments')
        .select('id, status, assigned_employee_id')
        .eq('id', appointmentId)
        .single()


      if (beforeError) {
        throw beforeError
      }

      if (!beforeUpdate) {
        throw new Error('Appointment not found')
      }

      if (beforeUpdate.assigned_employee_id !== employeeId) {
        throw new Error('Employee ID mismatch')
      }

      // Update appointment status
      const { data: updateResult, error } = await supabase
        .from('appointments')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', appointmentId)
        .eq('assigned_employee_id', employeeId)
        .select('id, status, assigned_employee_id')

      if (error) throw error
      
      if (!updateResult || updateResult.length === 0) {
        throw new Error('No rows were updated - check appointment ID and employee assignment')
      }

      // Verify the update was successful
      const { data: afterUpdate, error: afterError } = await supabase
        .from('appointments')
        .select('id, status, assigned_employee_id')
        .eq('id', appointmentId)
        .single()


      // Add a small delay to ensure database consistency before refreshing
      await new Promise(resolve => setTimeout(resolve, 500))
      
      return true
    } catch (err) {
      console.error('Error updating appointment status:', err)
      setError(err instanceof Error ? err.message : 'Error actualizando estado de la cita')
      return false
    } finally {
      // Always refresh appointments regardless of success or failure
      // This ensures UI stays synchronized with database state
      try {
        await fetchAppointments()
      } catch (refreshError) {
        console.error('Error refreshing appointments after update attempt:', refreshError)
      }
    }
  }
  return {
    assignedAppointments,
    availableAppointments,
    loading,
    error,
    takeAppointment,
    updateAppointmentStatus,
    refetch: fetchAppointments
  }
}