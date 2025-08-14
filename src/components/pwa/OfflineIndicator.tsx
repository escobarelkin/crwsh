import React from 'react'
import { WifiOff, Wifi } from 'lucide-react'
import { usePWA } from '../../hooks/usePWA'

export function OfflineIndicator() {
  const { isOnline } = usePWA()

  if (isOnline) {
    return null
  }

  return (
    <div className="fixed top-0 left-0 right-0 z-50">
      <div className="bg-amber-500 text-white px-4 py-2">
        <div className="flex items-center justify-center space-x-2 text-sm font-medium">
          <WifiOff className="w-4 h-4" />
          <span>Sin conexión - Modo offline activado</span>
        </div>
      </div>
    </div>
  )
}