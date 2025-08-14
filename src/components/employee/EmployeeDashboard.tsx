import React, { useState } from 'react'
import { Calendar, CheckCircle, Clock, User, Filter, LogOut, UserPlus, AlertCircle, Building2 } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useEmployeeStats } from '../../hooks/useEmployeeStats'
import { useEmployeeAppointments } from '../../hooks/useEmployeeAppointments'
import { useEmployeeNotifications } from '../../hooks/useEmployeeNotifications'
import { EmployeeAppointmentCard } from './EmployeeAppointmentCard'
import { EmployeeNotificationBell } from '../notifications/EmployeeNotificationBell'

export function EmployeeDashboard() {
  const { userProfile, signOut } = useAuth()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [isActive, setIsActive] = useState(true)
  
  const { stats, loading, error, saveEmployeeStatus, statusLoading } = useEmployeeStats(
    userProfile?.id || null,
    selectedDate,
    isActive,
    setIsActive // Pass the setter to update status when loaded
  )

  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead
  } = useEmployeeNotifications(userProfile?.id || null, userProfile?.workspace_id || null)
  const { 
    assignedAppointments, 
    availableAppointments, 
    loading: appointmentsLoading, 
    error: appointmentsError,
    takeAppointment,
    updateAppointmentStatus
  } = useEmployeeAppointments({
    employeeId: userProfile?.id || null,
    workspaceId: userProfile?.workspace_id || null,
    selectedDate
  })
  const handleSignOut = async () => {
    await signOut()
  }

  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  const quickFilters = [
    { label: 'Ayer', value: yesterday },
    { label: 'Hoy', value: today },
    { label: 'Mañana', value: tomorrow }
  ]

  const handleStatusChange = async (newStatus: boolean) => {
    setIsActive(newStatus)
    if (userProfile?.id) {
      await saveEmployeeStatus(newStatus)
    }
  }


  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-600">Cargando dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Error</h2>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="text-lg font-bold text-gray-900">
                  {getGreeting()}, {userProfile?.full_name?.split(' ')[0]}! 👋
                </h1>
                <p className="text-sm text-gray-500">
                  Dashboard Empleado
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              {/* Employee Notifications Bell */}
              <EmployeeNotificationBell
                notifications={notifications}
                unreadCount={unreadCount}
                onMarkAsRead={markAsRead}
                onMarkAllAsRead={markAllAsRead}
              />
              
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="px-4 sm:px-6 lg:px-8 py-6 max-w-md mx-auto lg:max-w-4xl">
        {/* Greeting Section */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-gray-600">
                {userProfile?.workspace?.name}
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {/* Services Taken */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/50 shadow-lg hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-600 mb-1">
                  Servicios Tomados
                </p>
                <p className="text-3xl font-bold text-blue-700">
                  {stats.servicesTaken}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                <Clock className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* Services Completed */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/50 shadow-lg hover:shadow-xl transition-all duration-200">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-green-600 mb-1">
                  Servicios Completados
                </p>
                <p className="text-3xl font-bold text-green-700">
                  {stats.servicesCompleted}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center shadow-lg">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* Status */}
          <div className={`bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/50 shadow-lg hover:shadow-xl transition-all duration-200`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className={`text-sm font-medium mb-1 ${isActive ? 'text-emerald-600' : 'text-red-600'}`}>
                  Estado
                </p>
                <p className={`text-3xl font-bold ${isActive ? 'text-emerald-700' : 'text-red-700'}`}>
                  {isActive ? 'Activo' : 'Inactivo'}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg ${isActive ? 'bg-gradient-to-r from-emerald-500 to-emerald-600' : 'bg-gradient-to-r from-red-500 to-red-600'}`}>
                <User className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 mb-6">
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center">
                <Filter className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-lg font-bold text-gray-900">Filtros</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Date Filter */}
              <div className="flex flex-col">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Fecha
                </label>
                
                <div className="space-y-3 flex-1">
                  {/* Quick Filters */}
                  <div className="flex space-x-2">
                    {quickFilters.map((filter) => (
                      <button
                        key={filter.value}
                        onClick={() => setSelectedDate(filter.value)}
                        className={`
                          px-4 py-2 text-sm font-medium rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95
                          ${selectedDate === filter.value
                            ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg'
                            : 'bg-white/60 text-gray-700 hover:bg-white/80 border border-white/40'
                          }
                        `}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>

                  {/* Date Picker */}
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/60"
                  />
                </div>
              </div>

              {/* Status Filter */}
              <div className="flex flex-col">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado
                </label>
                
                <div className="mt-[52px] flex-1">
                  <select
                    value={isActive ? 'active' : 'inactive'}
                    onChange={(e) => handleStatusChange(e.target.value === 'active')}
                    disabled={statusLoading}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/60 h-[42px]"
                  >
                    <option value="active">{statusLoading ? 'Guardando...' : 'Activo'}</option>
                    <option value="inactive">{statusLoading ? 'Guardando...' : 'Inactivo'}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Appointments Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Assigned Appointments */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
            <div className="p-6 border-b border-white/20">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
                  <Calendar className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Mis Citas Asignadas
                </h2>
                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full">
                  {assignedAppointments.length}
                </span>
              </div>
            </div>
            
            <div className="p-6">
              {appointmentsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-500">Cargando citas...</p>
                </div>
              ) : appointmentsError ? (
                <div className="text-center py-8">
                  <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                  <p className="text-red-600 text-sm">{appointmentsError}</p>
                </div>
              ) : assignedAppointments.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
                    <Calendar className="w-8 h-8 text-gray-500" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No tienes citas asignadas
                  </h3>
                  <p className="text-gray-500">
                    Las citas que tomes aparecerán aquí
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {assignedAppointments.map((appointment) => (
                    <EmployeeAppointmentCard
                      key={appointment.id}
                      appointment={appointment}
                      isAssigned={true}
                      onStatusUpdate={updateAppointmentStatus}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
          {/* Available Appointments */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
            <div className="p-6 border-b border-white/20">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center">
                  <UserPlus className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-lg font-semibold text-gray-900">
                  Citas Disponibles para Tomar
                </h2>
                <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                  {availableAppointments.length}
                </span>
              </div>
            </div>
            
            <div className="p-6">
              {appointmentsLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
                  <p className="text-gray-500">Cargando citas...</p>
                </div>
              ) : appointmentsError ? (
                <div className="text-center py-8">
                  <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                  <p className="text-red-600 text-sm">{appointmentsError}</p>
                </div>
              ) : availableAppointments.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
                    <Clock className="w-8 h-8 text-gray-500" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No hay citas disponibles
                  </h3>
                  <p className="text-gray-500">
                    Todas las citas del día están asignadas o completadas
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {availableAppointments.map((appointment) => (
                    <EmployeeAppointmentCard
                      key={appointment.id}
                      appointment={appointment}
                      isAssigned={false}
                      onTakeAppointment={takeAppointment}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

// Helper function for greeting
function getGreeting() {
  const currentHour = new Date().getHours()
  if (currentHour < 12) return 'Buenos días'
  if (currentHour < 18) return 'Buenas tardes'
  return 'Buenas noches'
}