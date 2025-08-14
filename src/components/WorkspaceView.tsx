import React from 'react'
import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { BusinessConfigurationView } from './business/BusinessConfigurationView'
import { ServiceTrackingView } from './services/ServiceTrackingView'
import { EmployeeDashboard } from './employee/EmployeeDashboard'
import { AdminDashboard } from './admin/AdminDashboard'
import { EmployeesManagementView } from './admin/EmployeesManagementView'
import { Loader2, AlertCircle, LogOut } from 'lucide-react'

export function WorkspaceView() {
  const { userProfile, signOut } = useAuth()
  const [showBusinessConfig, setShowBusinessConfig] = useState(false)
  const [showAppointmentsView, setShowAppointmentsView] = useState(false)
  const [showEmployeesView, setShowEmployeesView] = useState(false)
  const [loading, setLoading] = useState(true)

  // Simulate loading check for user profile
  useEffect(() => {
    if (userProfile) {
      setLoading(false)
    }
  }, [userProfile])

  const isAdmin = userProfile?.role?.name === 'workspace_admin' || userProfile?.role?.name === 'super_admin'
  const isEmployee = userProfile?.role?.name === 'employee'

  // If showing business configuration, render that view
  if (showBusinessConfig) {
    return (
      <BusinessConfigurationView 
        onBack={() => setShowBusinessConfig(false)} 
      />
    )
  }

  // If showing appointments view, render that view
  if (showAppointmentsView) {
    return (
      <ServiceTrackingView 
        onBack={() => setShowAppointmentsView(false)} 
      />
    )
  }

  // If showing employees view, render that view
  if (showEmployeesView) {
    return (
      <EmployeesManagementView 
        onBack={() => setShowEmployeesView(false)} 
      />
    )
  }

  // Show loading while checking session
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-blue-600">Verificando sesión...</p>
        </div>
      </div>
    )
  }

  // If no user profile, it means no valid session - this will trigger login form in App.tsx
  if (!userProfile) {
    return null
  }

  if (!userProfile?.workspace_id) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md w-full">
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-6" />
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">Sin Workspace Asignado</h2>
            <p className="text-gray-600 mb-8">
              No tienes un workspace asignado. Contacta al administrador para obtener acceso.
            </p>
            
            {/* User info */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-gray-600 mb-1">Usuario actual:</p>
              <p className="font-medium text-gray-900">{userProfile?.full_name}</p>
              <p className="text-sm text-gray-500">{userProfile?.email}</p>
              <p className="text-sm text-gray-500">Rol: {userProfile?.role?.name}</p>
            </div>

            {/* Logout button */}
            <button
              onClick={async () => {
                await signOut();
              }}
              className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Render appropriate dashboard based on user role
  if (isEmployee) {
    return <EmployeeDashboard />
  }

  if (isAdmin) {
    return (
      <AdminDashboard 
        onOpenBusinessConfig={() => setShowBusinessConfig(true)}
        onOpenAppointments={() => setShowAppointmentsView(true)}
        onOpenEmployees={() => setShowEmployeesView(true)}
      />
    )
  }

  // Fallback for unknown roles
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="text-center max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-6" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">Rol No Reconocido</h2>
          <p className="text-gray-600 mb-8">
            Tu rol no está configurado correctamente. Contacta al administrador.
          </p>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-600 mb-1">Usuario actual:</p>
            <p className="font-medium text-gray-900">{userProfile?.full_name}</p>
            <p className="text-sm text-gray-500">{userProfile?.email}</p>
            <p className="text-sm text-gray-500">Rol: {userProfile?.role?.name}</p>
          </div>

          <button
            onClick={async () => {
              await signOut();
            }}
            className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </div>
    </div>
  )
}