import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { TimeSlot } from '../types/appointment'
import { WorkspaceBusinessHours, WorkspaceWashPoint } from '../types/business'

export function useAvailableSlots(
  workspaceId: string | null,
  serviceId: string | null,
  selectedDate: string | null,
  businessHours: WorkspaceBusinessHours[],
  washPoints: WorkspaceWashPoint[]
) {
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!workspaceId || !serviceId || !selectedDate) {
      setAvailableSlots([])
      return
    }

    calculateAvailableSlots()
  }, [workspaceId, serviceId, selectedDate, businessHours, washPoints])

  const calculateAvailableSlots = async () => {
    if (!workspaceId || !serviceId || !selectedDate) return

    try {
      setLoading(true)
      setError(null)


      // Get day of week (0 = Sunday, 6 = Saturday)
      const [year, month, day] = selectedDate.split('-').map(Number)
      const date = new Date(year, month - 1, day, 12, 0, 0) // Noon to avoid timezone issues
      const dayOfWeek = date.getDay()


      // Find business hours for this day
      const dayHours = businessHours.find(h => h.day_of_week === dayOfWeek)

      if (!dayHours || !dayHours.is_open) {
        setAvailableSlots([])
        return
      }

      // Get service details
      const { data: service, error: serviceError } = await supabase
        .from('workspace_services')
        .select('duration_minutes')
        .eq('id', serviceId)
        .single()

      if (serviceError) throw serviceError


      // Get wash points that offer this service
      const availableWashPoints = washPoints.filter(wp => 
        wp.services?.some(s => s.id === serviceId)
      )


      if (availableWashPoints.length === 0) {
        setAvailableSlots([])
        return
      }

      // Get existing appointments for this date and wash points
      const washPointIds = availableWashPoints.map(wp => wp.id)

      const { data: existingAppointments, error: appointmentsError } = await supabase
        .from('appointments')
        .select('wash_point_id, appointment_time, duration_minutes')
        .eq('appointment_date', selectedDate)
        .in('wash_point_id', washPointIds)
        .not('status', 'in', '(cancelled)')

      if (appointmentsError) throw appointmentsError


      // Generate time slots
      const slots: TimeSlot[] = []
      const serviceDuration = service.duration_minutes

      // Helper function to convert time string to minutes
      const timeToMinutes = (timeStr: string): number => {
        const [hours, minutes] = timeStr.split(':').map(Number)
        return hours * 60 + minutes
      }

      // Helper function to convert minutes to time string
      const minutesToTime = (minutes: number): string => {
        const hours = Math.floor(minutes / 60)
        const mins = minutes % 60
        return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
      }

      // Check if a time slot conflicts with existing appointments
      const hasConflict = (washPointId: string, startTime: string, duration: number): boolean => {
        const startMinutes = timeToMinutes(startTime)
        const endMinutes = startMinutes + duration

        return existingAppointments?.some(apt => {
          if (apt.wash_point_id !== washPointId) return false
          const aptStartMinutes = timeToMinutes(apt.appointment_time)
          const aptEndMinutes = aptStartMinutes + apt.duration_minutes

          // Check for overlap
          return (startMinutes < aptEndMinutes && endMinutes > aptStartMinutes)
        }) || false
      }


      // Generate slots for morning hours
      if (dayHours.morning_open_time && dayHours.morning_close_time) {
        const morningStart = timeToMinutes(dayHours.morning_open_time)
        const morningEnd = timeToMinutes(dayHours.morning_close_time)


        for (let time = morningStart; time + serviceDuration <= morningEnd; time += 30) {
          const timeStr = minutesToTime(time)
          
          // Check availability for each wash point
          for (const washPoint of availableWashPoints) {
            const isAvailable = !hasConflict(washPoint.id, timeStr, serviceDuration)

            slots.push({
              time: timeStr,
              available: isAvailable,
              washPointId: washPoint.id,
              washPointName: washPoint.name
            })
          }
        }
      }

      // Generate slots for afternoon hours
      if (dayHours.afternoon_open_time && dayHours.afternoon_close_time) {
        const afternoonStart = timeToMinutes(dayHours.afternoon_open_time)
        const afternoonEnd = timeToMinutes(dayHours.afternoon_close_time)


        for (let time = afternoonStart; time + serviceDuration <= afternoonEnd; time += 30) {
          const timeStr = minutesToTime(time)
          
          // Check availability for each wash point
          for (const washPoint of availableWashPoints) {
            const isAvailable = !hasConflict(washPoint.id, timeStr, serviceDuration)
            
            slots.push({
              time: timeStr,
              available: isAvailable,
              washPointId: washPoint.id,
              washPointName: washPoint.name
            })
          }
        }
      }

      // Sort slots by time and group by time (show only first available wash point per time)
      const groupedSlots = slots.reduce((acc, slot) => {
        const existing = acc.find(s => s.time === slot.time)
        if (!existing && slot.available) {
          acc.push(slot)
        }
        return acc
      }, [] as TimeSlot[])

      groupedSlots.sort((a, b) => a.time.localeCompare(b.time))

      setAvailableSlots(groupedSlots)

    } catch (err) {
      console.error('Error calculating available slots:', err)
      setError(err instanceof Error ? err.message : 'Error calculando disponibilidad')
      setAvailableSlots([])
    } finally {
      setLoading(false)
    }
  }

  return {
    availableSlots,
    loading,
    error,
    refetch: calculateAvailableSlots
  }
}