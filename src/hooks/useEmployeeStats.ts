import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

interface EmployeeStats {
  servicesTaken: number
  servicesCompleted: number
}

interface EmployeeStatusRecord {
  employee_id: string
  date: string
  is_active: boolean
}
export function useEmployeeStats(
  employeeId: string | null,
  selectedDate: string,
  isActive: boolean,
  onStatusChange?: (newStatus: boolean) => void
) {
  const [stats, setStats] = useState<EmployeeStats>({
    servicesTaken: 0,
    servicesCompleted: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusLoading, setStatusLoading] = useState(false)

  useEffect(() => {
    if (!employeeId) {
      setStats({ servicesTaken: 0, servicesCompleted: 0 })
      setLoading(false)
      return
    }

    fetchEmployeeStats()
    loadEmployeeStatus()
  }, [employeeId, selectedDate])

  const loadEmployeeStatus = async () => {
    if (!employeeId) return

    try {
      // Check if there's a status record for this employee and date
      const { data: statusRecord, error: statusError } = await supabase
        .from('employee_daily_status')
        .select('is_active')
        .eq('employee_id', employeeId)
        .eq('date', selectedDate)
        .maybeSingle()

      if (statusError && statusError.code !== 'PGRST116') {
        console.error('Error loading employee status:', statusError)
        return
      }

      // If there's a record, use that status, otherwise default to active
      const currentStatus = statusRecord ? statusRecord.is_active : true
      if (onStatusChange) {
        onStatusChange(currentStatus)
      }
    } catch (err) {
      console.error('Error loading employee status:', err)
    }
  }

  const saveEmployeeStatus = async (newStatus: boolean) => {
    if (!employeeId) return false

    try {
      setStatusLoading(true)
      const { error } = await supabase
        .from('employee_daily_status')
        .upsert({
          employee_id: employeeId,
          date: selectedDate,
          is_active: newStatus
        })

      if (error) throw error
      return true
    } catch (err) {
      console.error('Error saving employee status:', err)
      return false
    } finally {
      setStatusLoading(false)
    }
  }

  const fetchEmployeeStats = async () => {
    if (!employeeId) return

    try {
      setLoading(true)
      setError(null)

      // Get services taken (assigned to this employee for the selected date)
      const { data: servicesTaken, error: takenError } = await supabase
        .from('appointments')
        .select('id')
        .eq('assigned_employee_id', employeeId)
        .eq('appointment_date', selectedDate)
        .not('status', 'eq', 'cancelled')

      if (takenError) throw takenError

      // Get services completed (completed or paid status for the selected date)
      const { data: servicesCompleted, error: completedError } = await supabase
        .from('appointments')
        .select('id')
        .eq('assigned_employee_id', employeeId)
        .eq('appointment_date', selectedDate)
        .in('status', ['completed', 'paid'])

      if (completedError) throw completedError

      setStats({
        servicesTaken: servicesTaken?.length || 0,
        servicesCompleted: servicesCompleted?.length || 0
      })
    } catch (err) {
      console.error('Error fetching employee stats:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  return {
    stats,
    loading,
    error,
    statusLoading,
    refetch: fetchEmployeeStats,
    saveEmployeeStatus,
    loadEmployeeStatus
  }
}