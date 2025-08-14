import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { Notification as AppNotification, NotificationState } from '../types/notification'

export function useNotifications(userId: string | null, workspaceId: string | null) {
  const [state, setState] = useState<NotificationState>({
    notifications: [],
    unreadCount: 0,
    loading: true,
    error: null
  })

  useEffect(() => {
    if (!userId || !workspaceId) {
      setState(prev => ({ ...prev, loading: false }))
      return
    }

    fetchNotifications()
    setupRealtimeSubscription()

    return () => {
      supabase.removeAllChannels()
    }
  }, [userId, workspaceId])

  const fetchNotifications = async () => {
    if (!userId || !workspaceId) return

    try {
      setState(prev => ({ ...prev, loading: true, error: null }))


      // Fetch recent notifications (last 50)
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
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
      console.error('Error fetching notifications:', err)
      setState(prev => ({
        ...prev,
        error: err instanceof Error ? err.message : 'Error desconocido',
        loading: false
      }))
    }
  }

  const setupRealtimeSubscription = () => {
    if (!userId || !workspaceId) return


    const channel = supabase
      .channel(`notifications_${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {

          if (payload.eventType === 'INSERT' && payload.new) {
            // Add new notification to the beginning of the list
            setState(prev => ({
              ...prev,
              notifications: [payload.new as AppNotification, ...prev.notifications],
              unreadCount: prev.unreadCount + 1
            }))

            // Show browser notification if supported
          } else if (payload.eventType === 'UPDATE' && payload.new) {
            // Update existing notification
            setState(prev => ({
              ...prev,
              notifications: prev.notifications.map(n => 
                n.id === payload.new.id ? payload.new as AppNotification : n
              ),
              unreadCount: prev.notifications.filter(n => 
                n.id === payload.new.id ? !(payload.new as AppNotification).read : !n.read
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
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId)
        .eq('user_id', userId)

      if (error) throw error

    } catch (err) {
      console.error('Error marking notification as read:', err)
    }
  }

  const markAllAsRead = async () => {
    if (!userId) return

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId)
        .eq('read', false)

      if (error) throw error

    } catch (err) {
      console.error('Error marking all notifications as read:', err)
    }
  }

  return {
    ...state,
    markAsRead,
    markAllAsRead,
    refetch: fetchNotifications
  }
}