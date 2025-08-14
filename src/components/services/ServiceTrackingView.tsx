import React, { useState } from 'react'
import { ArrowLeft, Calendar, Filter, Users, Clock, TrendingUp } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useAppointments } from '../../hooks/useAppointments'
import { AppointmentCard } from './AppointmentCard'
import { DateFilter } from './DateFilter'
import { StatusFilter } from './StatusFilter'
import { StatusMetrics } from './StatusMetrics'
import { AppointmentStatus } from '../../types/appointment'

interface ServiceTrackingViewProps {
  onBack: () => void
}

export function ServiceTrackingView({ onBack }: ServiceTrackingViewProps) {
  const { userProfile } = useAuth()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedStatus, setSelectedStatus] = useState<AppointmentStatus | undefined>(undefined)
  
  const { 
    appointments, 
    loading, 
    error, 
    updateAppointmentStatus, 
    assignEmployee,
    getStatusCounts 
  } = useAppointments({
    workspaceId: userProfile?.workspace_id || null,
    date: selectedDate,
    status: selectedStatus
  })

  const statusCounts = getStatusCounts()
  const isAdmin = userProfile?.role?.name === 'workspace_admin' || userProfile?.role?.name === 'super_admin'

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-blue-600">Cargando citas...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Clock className="w-8 h-8 text-red-600" />
          </div>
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
              className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">
                  Administración de Servicios
                </h1>
                <p className="text-sm text-gray-600">
                  Gestiona y da seguimiento a las citas
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="px-4 py-6 max-w-md mx-auto lg:max-w-4xl">
        {/* Metrics */}
        <div className="mb-6">
          <StatusMetrics statusCounts={statusCounts} />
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
            <DateFilter
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
              selectedStatus={selectedStatus}
              onStatusChange={setSelectedStatus}
            />
          </div>
        </div>

        {/* Appointments List */}
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-gray-500" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  No hay citas
                </h3>
                <p className="text-gray-500">
                  {selectedStatus 
                    ? `No hay citas con estado "${selectedStatus}" para la fecha seleccionada.`
                    : 'No hay citas programadas para la fecha seleccionada.'
                  }
                </p>
              </div>
            </div>
          ) : (
            appointments.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                onStatusUpdate={updateAppointmentStatus}
                onEmployeeAssign={assignEmployee}
                canEdit={isAdmin}
              />
            ))
          )}
        </div>
      </main>
    </div>
  )
}