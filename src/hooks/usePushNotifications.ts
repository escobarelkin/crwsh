import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

interface PushNotificationState {
  isSupported: boolean
  permission: NotificationPermission
  subscription: PushSubscription | null
  isSubscribed: boolean
}

export function usePushNotifications(userId: string | null) {
  const [state, setState] = useState<PushNotificationState>({
    isSupported: 'serviceWorker' in navigator && 'PushManager' in window,
    permission: 'default',
    subscription: null,
    isSubscribed: false
  })

  useEffect(() => {
    if (!state.isSupported || !userId) return

    initializePushNotifications()
  }, [state.isSupported, userId])

  const initializePushNotifications = async () => {
    try {
      // Get current permission
      const permission = Notification.permission
      
      // Get service worker registration
      const registration = await navigator.serviceWorker.ready
      
      // Get existing subscription
      const subscription = await registration.pushManager.getSubscription()
      
      setState(prev => ({
        ...prev,
        permission,
        subscription,
        isSubscribed: !!subscription
      }))

      console.log('🔔 Push Notifications initialized:', {
        permission,
        hasSubscription: !!subscription
      })

    } catch (error) {
      console.error('❌ Push Notifications initialization failed:', error)
    }
  }

  const requestPermission = async (): Promise<boolean> => {
    if (!state.isSupported) {
      console.warn('⚠️ Push notifications not supported')
      return false
    }

    try {
      const permission = await Notification.requestPermission()
      
      setState(prev => ({ ...prev, permission }))
      
      console.log('🔔 Permission result:', permission)
      return permission === 'granted'
    } catch (error) {
      console.error('❌ Permission request failed:', error)
      return false
    }
  }

  const subscribe = async (): Promise<boolean> => {
    if (!state.isSupported || !userId) {
      console.warn('⚠️ Cannot subscribe: not supported or no user')
      return false
    }

    try {
      // Request permission first
      const hasPermission = await requestPermission()
      if (!hasPermission) {
        console.warn('⚠️ Permission denied')
        return false
      }

      // Get service worker registration
      const registration = await navigator.serviceWorker.ready
      
      // Subscribe to push notifications
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(getVAPIDPublicKey())
      })

      // Save subscription to database
      const success = await saveSubscriptionToDatabase(subscription)
      
      if (success) {
        setState(prev => ({
          ...prev,
          subscription,
          isSubscribed: true
        }))
        
        console.log('✅ Push subscription successful')
        return true
      }
      
      return false
    } catch (error) {
      console.error('❌ Push subscription failed:', error)
      return false
    }
  }

  const unsubscribe = async (): Promise<boolean> => {
    if (!state.subscription) {
      console.warn('⚠️ No subscription to unsubscribe from')
      return false
    }

    try {
      // Unsubscribe from push manager
      const success = await state.subscription.unsubscribe()
      
      if (success) {
        // Remove from database
        await removeSubscriptionFromDatabase()
        
        setState(prev => ({
          ...prev,
          subscription: null,
          isSubscribed: false
        }))
        
        console.log('✅ Push unsubscription successful')
      }
      
      return success
    } catch (error) {
      console.error('❌ Push unsubscription failed:', error)
      return false
    }
  }

  const saveSubscriptionToDatabase = async (subscription: PushSubscription): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('push_subscriptions')
        .upsert({
          user_id: userId,
          endpoint: subscription.endpoint,
          p256dh: arrayBufferToBase64(subscription.getKey('p256dh')),
          auth: arrayBufferToBase64(subscription.getKey('auth')),
          created_at: new Date().toISOString()
        })

      if (error) throw error
      
      console.log('💾 Subscription saved to database')
      return true
    } catch (error) {
      console.error('❌ Failed to save subscription:', error)
      return false
    }
  }

  const removeSubscriptionFromDatabase = async (): Promise<boolean> => {
    try {
      const { error } = await supabase
        .from('push_subscriptions')
        .delete()
        .eq('user_id', userId)

      if (error) throw error
      
      console.log('🗑️ Subscription removed from database')
      return true
    } catch (error) {
      console.error('❌ Failed to remove subscription:', error)
      return false
    }
  }

  return {
    ...state,
    requestPermission,
    subscribe,
    unsubscribe
  }
}

// Helper functions
function getVAPIDPublicKey(): string {
  // This should be your VAPID public key
  // For now, return a placeholder - you'll need to generate real VAPID keys
  return 'BEl62iUYgUivxIkv69yViEuiBIa40HI80NqIUHI80NqIUHI80NqIUHI80NqIUHI80NqIUHI80NqIUHI80NqIUHI80NqI'
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - base64String.length % 4) % 4)
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/')

  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

function arrayBufferToBase64(buffer: ArrayBuffer | null): string {
  if (!buffer) return ''
  
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return window.btoa(binary)
}