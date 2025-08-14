import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { EmployeeNotification, EmployeeNotificationState } from '../types/employeeNotification'

export function useEmployeeNotifications(employeeId: string | null, workspaceId: string | null) {
  const [state, setState] = useState<EmployeeNotificationState>({
    notifications: [],
    unreadCount: 0,
    loading: true,
    error: null
  })

  useEffect(() => {
    if (!employeeId || !workspaceId) {
      setState(prev => ({ ...prev, loading: false }))
      return
    }

    fetchNotifications()
    setupRealtimeSubscription()

    return () => {
      supabase.removeAllChannels()
    }
  }, [employeeId, workspaceId])

  const fetchNotifications = async () => {
    if (!employeeId || !workspaceId) return

    try {
      setState(prev => ({ ...prev, loading: true, error: null }))


      // Fetch recent notifications (last 50)
      const { data, error } = await supabase
        .from('employee_notifications')
        .select('*')
        .eq('employee_id', employeeId)
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) throw error


      const notifications = data || []
      const unreadCount = notifications.filter(n => !n.read).length

      setState(prev => ({
        ...prev,
        notifications,
        unreadCount,
        loading: false
      }))
    } catch (err) {
      console.error('Error fetching employee notifications:', err)
      setState(prev => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Error desconocido',
        loading: false
      }))
    }
  }

  const setupRealtimeSubscription = () => {
    if (!employeeId || !workspaceId) return


    const channel = supabase
      .channel(`employee_notifications_${employeeId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'employee_notifications',
          filter: `employee_id=eq.${employeeId}`
        },
        (payload) => {

          if (payload.eventType === 'INSERT' && payload.new) {
            // Add new notification to the beginning of the list
            setState(prev => ({
              ...prev,
              notifications: [payload.new as EmployeeNotification, ...prev.notifications],
              unreadCount: prev.unreadCount + 1
            }))
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            // Update existing notification
            setState(prev => ({
              ...prev,
              notifications: prev.notifications.map(n => 
                n.id === payload.new.id ? payload.new as EmployeeNotification : n
              ),
              unreadCount: prev.notifications.filter(n => 
                n.id === payload.new.id ? !(payload.new as EmployeeNotification).read : !n.read
              ).length
            }))
          }
        }
      )
      .subscribe()
  }

  const markAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('employee_notifications')
        .update({ read: true })
        .eq('id', notificationId)
        .eq('employee_id', employeeId)

      if (error) throw error

    } catch (err) {
      console.error('Error marking employee notification as read:', err)
    }
  }

  const markAllAsRead = async () => {
    if (!employeeId) return

    try {
      const { error } = await supabase
        .from('employee_notifications')
        .update({ read: true })
        .eq('employee_id', employeeId)
        .eq('read', false)

      if (error) throw error

    } catch (err) {
      console.error('Error marking all employee notifications as read:', err)
    }
  }

  return {
    ...state,
    markAsRead,
    markAllAsRead,
    refetch: fetchNotifications
  }
}