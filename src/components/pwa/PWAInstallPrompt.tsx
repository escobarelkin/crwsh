import React, { useState } from 'react'
import { Download, X, Smartphone, Monitor } from 'lucide-react'
import { usePWA } from '../../hooks/usePWA'

export function PWAInstallPrompt() {
  const { isInstallable, isInstalled, installApp } = usePWA()
  const [isVisible, setIsVisible] = useState(true)
  const [isInstalling, setIsInstalling] = useState(false)

  // Don't show if not installable, already installed, or dismissed
  if (!isInstallable || isInstalled || !isVisible) {
    return null
  }

  const handleInstall = async () => {
    setIsInstalling(true)
    
    try {
      const success = await installApp()
      if (success) {
        setIsVisible(false)
      }
    } catch (error) {
      console.error('Install failed:', error)
    } finally {
      setIsInstalling(false)
    }
  }

  const handleDismiss = () => {
    setIsVisible(false)
    // Store dismissal in localStorage to avoid showing again soon
    localStorage.setItem('pwa-install-dismissed', Date.now().toString())
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50">
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
              <Smartphone className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-semibold text-gray-900 text-sm">
              Instalar CarWash Pro
            </h3>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-gray-600 text-sm mb-4">
          Instala la app para acceso rápido, notificaciones y funcionalidad offline.
        </p>

        <div className="flex items-center space-x-2 mb-4">
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <Monitor className="w-3 h-3" />
            <span>Acceso rápido</span>
          </div>
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <span>•</span>
            <span>Notificaciones</span>
          </div>
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <span>•</span>
            <span>Offline</span>
          </div>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={handleInstall}
            disabled={isInstalling}
            className="flex-1 flex items-center justify-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 text-white font-medium rounded-xl transition-all transform hover:scale-105 active:scale-95 disabled:transform-none"
          >
            <Download className="w-4 h-4" />
            <span>{isInstalling ? 'Instalando...' : 'Instalar'}</span>
          </button>
          
          <button
            onClick={handleDismiss}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-xl transition-colors"
          >
            Ahora no
          </button>
        </div>
      </div>
    </div>
  )
}