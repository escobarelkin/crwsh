import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Employee } from '../types/employee'

export function useEmployees(workspaceId: string | null, appointmentDate?: string) {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!workspaceId) {
      setEmployees([])
      setLoading(false)
      return
    }

    fetchEmployees()
  }, [workspaceId, appointmentDate])

  const fetchEmployees = async () => {
    if (!workspaceId) return

    try {
      setLoading(true)
      setError(null)

      // Add a small delay to ensure database consistency
      await new Promise(resolve => setTimeout(resolve, 100))


      // Use workspace_employees view for better compatibility
      let query = supabase
        .from('workspace_employees')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('full_name')

      const { data, error: fetchError } = await query

      if (fetchError) throw fetchError

      let transformedEmployees: Employee[] = (data || [])
        .filter(user => {
          const roleName = user.role_name
          const isValidRole = roleName === 'employee' || roleName === 'workspace_admin'
          return isValidRole
        })
        .map(user => ({
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role_name: user.role_name || '',
        is_active: user.is_active,
        workspace_id: user.workspace_id
        }))

      // If appointment date is provided, filter employees available on that date
      if (appointmentDate) {
        // Get day of week for the appointment date
        const [year, month, day] = appointmentDate.split('-').map(Number)
        const date = new Date(year, month - 1, day, 12, 0, 0)
        const dayOfWeek = date.getDay()

        // Get business hours for that day
        const { data: businessHours, error: hoursError } = await supabase
          .from('workspace_business_hours')
          .select('*')
          .eq('workspace_id', workspaceId)
          .eq('day_of_week', dayOfWeek)
          .eq('is_open', true)
          .single()

        if (hoursError && hoursError.code !== 'PGRST116') {
          throw hoursError
        }

        // If the workspace is closed on that day, return empty array
        if (!businessHours) {
          transformedEmployees = []
        }
      }

      setEmployees(transformedEmployees)
    } catch (err) {
      console.error('Error fetching employees:', err)
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setLoading(false)
    }
  }

  return {
    employees,
    loading,
    error,
    refetch: fetchEmployees
  }
}