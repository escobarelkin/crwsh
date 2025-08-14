import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { AppointmentWithDetails } from '../types/employee'

export function useAppointmentTracking(appointmentId: string | null) {
  const [appointment, setAppointment] = useState<AppointmentWithDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!appointmentId) {
      setLoading(false)
      return
    }

    fetchAppointment()
    setupRealtimeSubscription()

    return () => {
      supabase.removeAllChannels()
    }
  }, [appointmentId])

  const fetchAppointment = async () => {
    if (!appointmentId) return

    try {
      setLoading(true)
      setError(null)

      const { data, error: fetchError } = await supabase
        .from('appointments')
        .select(`
          *,
          workspace:workspaces(name, address, phone, email),
          service:workspace_services(name, price, duration_minutes),
          wash_point:workspace_wash_points(name),
          assigned_employee:users(full_name, phone)
        `)
        .eq('id', appointmentId)
        .single()

      if (fetchError) throw fetchError

      if (!data) {
        throw new Error('Cita no encontrada')
      }

      // Transform data to match AppointmentWithDetails interface
      const transformedData: AppointmentWithDetails = {
        ...data,
        workspace_name: data.workspace?.name || '',
        workspace_address: data.workspace?.address,
        workspace_phone: data.workspace?.phone,
        service_name: data.service?.name || '',
        service_price: data.service?.price || 0,
        service_duration: data.service?.duration_minutes || 0,
        wash_point_name: data.wash_point?.name || '',
        assigned_employee_name: data.assigned_employee?.full_name,
        assigned_employee_phone: data.assigned_employee?.phone
      }

      setAppointment(transformedData)
    } catch (err) {
      console.error('Error fetching appointment:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  const setupRealtimeSubscription = () => {
    if (!appointmentId) return


    const channel = supabase
      .channel(`appointment_tracking_${appointmentId}`)
      .on(
        'postgres_changes',
        {
          event: '*', // Listen to all events (INSERT, UPDATE, DELETE)
          schema: 'public',
          table: 'appointments',
          filter: `id=eq.${appointmentId}`
        },
        (payload) => {
          // Refresh appointment data when changes occur
          fetchAppointment()
        }
      )
      .subscribe()
  }

  return {
    appointment,
    loading,
    error,
    refetch: fetchAppointment
  }
}