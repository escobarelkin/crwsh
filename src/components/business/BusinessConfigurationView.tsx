import React, { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useBusinessConfiguration } from '../../hooks/useBusinessConfiguration'
import { WelcomeMessageEditor } from './WelcomeMessageEditor'
import { BusinessAddressEditor } from './BusinessAddressEditor'
import { BusinessHoursEditor } from './BusinessHoursEditor'
import { ServicesManager } from './ServicesManager'
import { WashPointsManager } from './WashPointsManager'
import { ArrowLeft, Loader2, AlertCircle, Settings } from 'lucide-react'

interface BusinessConfigurationViewProps {
  onBack: () => void
}

export function BusinessConfigurationView({ onBack }: BusinessConfigurationViewProps) {
  const { userProfile } = useAuth()
  const { data, loading, error, updateWorkspaceWelcomeMessage, updateWorkspaceAddress, refetch } = useBusinessConfiguration(
    userProfile?.workspace_id || null
  )
  const [refreshKey, setRefreshKey] = useState(0)

  // Wait for userProfile to load before checking admin status
  const isAdmin = userProfile?.role?.name === 'workspace_admin' || userProfile?.role?.name === 'super_admin'
  const isLoadingAuth = !userProfile

  const handleWelcomeMessageSave = async (message: string) => {
    const success = await updateWorkspaceWelcomeMessage(message)
    if (success) {
      // Force a complete refresh to get updated data
      if (userProfile?.workspace) {
        userProfile.workspace.welcome_message = message
      }
      // Trigger a re-render by calling refetch
      await refetch()
    }
    return success
  }

  const handleAddressSave = async (address: string) => {
    const success = await updateWorkspaceAddress(address)
    if (success) {
      // Actualizar el workspace local sin recargar toda la página
      if (userProfile?.workspace) {
        userProfile.workspace.address = address
      }
    }
    return success
  }

  const handleDataChange = async () => {
    await refetch()
    setRefreshKey(prev => prev + 1)
  }

  // Show loading while auth is still loading
  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-blue-600">Verificando permisos...</p>
        </div>
      </div>
    )
  }

  // Only show access denied after we know the user profile is loaded
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-6" />
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Acceso Denegado</h2>
            <p className="text-gray-600 mb-8">
              Solo los administradores pueden acceder a la configuración del negocio.
            </p>
            <button
              onClick={onBack}
              className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Volver</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-blue-600">Cargando configuración...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Error</h2>
          <p className="text-red-600 mb-6">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Mobile Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20">
        <div className="px-4 py-4">
          <div className="flex items-center space-x-3">
            <button
              onClick={onBack}
              className="p-2 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-indigo-600 flex items-center justify-center shadow-lg">
                <Settings className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">
                  Configurar mi Negocio
                </h1>
                <p className="text-sm text-gray-600">
                  Horarios, servicios y puntos de lavado
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="px-4 py-6 max-w-md mx-auto lg:max-w-4xl">
        <div className="space-y-6">
          {/* Welcome Message */}
          <WelcomeMessageEditor
            workspace={userProfile?.workspace!}
            onSave={handleWelcomeMessageSave}
          />

          {/* Business Address */}
          <BusinessAddressEditor
            workspace={userProfile?.workspace!}
            onSave={handleAddressSave}
          />

          {/* Business Hours */}
          <BusinessHoursEditor
            businessHours={data.businessHours}
            workspaceId={userProfile?.workspace_id!}
          />

          {/* Services */}
          <ServicesManager
            key={`services-${refreshKey}`}
            services={data.services}
            workspaceId={userProfile?.workspace_id!}
            onDataChange={handleDataChange}
          />

          {/* Wash Points */}
          <WashPointsManager
            key={`washpoints-${refreshKey}`}
            washPoints={data.washPoints}
            services={data.services}
            workspaceId={userProfile?.workspace_id!}
            onDataChange={handleDataChange}
          />
        </div>
      </main>
    </div>
  )
}