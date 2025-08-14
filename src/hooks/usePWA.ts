import { useState, useEffect } from 'react'

interface PWAInstallPrompt {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface PWAState {
  isInstallable: boolean
  isInstalled: boolean
  isOnline: boolean
  installPrompt: PWAInstallPrompt | null
}

export function usePWA() {
  const [state, setState] = useState<PWAState>({
    isInstallable: false,
    isInstalled: false,
    isOnline: navigator.onLine,
    installPrompt: null
  })

  useEffect(() => {
    // Check if app is already installed
    const checkInstalled = () => {
      const isInstalled = window.matchMedia('(display-mode: standalone)').matches ||
                          (window.navigator as any).standalone === true ||
                          document.referrer.includes('android-app://')
      
      setState(prev => ({ ...prev, isInstalled }))
    }

    // Listen for install prompt
    const handleBeforeInstallPrompt = (e: Event) => {
      console.log('💾 PWA: Install prompt available')
      e.preventDefault()
      
      setState(prev => ({
        ...prev,
        isInstallable: true,
        installPrompt: e as any
      }))
    }

    // Listen for app installed
    const handleAppInstalled = () => {
      console.log('✅ PWA: App installed')
      setState(prev => ({
        ...prev,
        isInstalled: true,
        isInstallable: false,
        installPrompt: null
      }))
    }

    // Listen for online/offline
    const handleOnline = () => {
      console.log('🌐 PWA: Back online')
      setState(prev => ({ ...prev, isOnline: true }))
    }

    const handleOffline = () => {
      console.log('📴 PWA: Gone offline')
      setState(prev => ({ ...prev, isOnline: false }))
    }

    // Register event listeners
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Initial checks
    checkInstalled()

    // Cleanup
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const installApp = async () => {
    if (!state.installPrompt) {
      console.warn('⚠️ PWA: No install prompt available')
      return false
    }

    try {
      console.log('📱 PWA: Showing install prompt')
      await state.installPrompt.prompt()
      
      const choiceResult = await state.installPrompt.userChoice
      console.log('👤 PWA: User choice:', choiceResult.outcome)
      
      if (choiceResult.outcome === 'accepted') {
        setState(prev => ({
          ...prev,
          isInstallable: false,
          installPrompt: null
        }))
        return true
      }
      
      return false
    } catch (error) {
      console.error('❌ PWA: Install failed:', error)
      return false
    }
  }

  return {
    ...state,
    installApp
  }
}