import React, { useState } from 'react'
import { 
  Clock, 
  User, 
  Phone, 
  Car, 
  MapPin, 
  DollarSign, 
  Calendar,
  MessageSquare,
  UserPlus,
  Loader2,
  Play,
  CheckCircle
} from 'lucide-react'
import { AppointmentWithDetails } from '../../types/employee'
import { AppointmentStatus } from '../../types/appointment'
import { StatusBadge } from '../services/StatusBadge'

interface EmployeeAppointmentCardProps {
  appointment: AppointmentWithDetails
  isAssigned: boolean
  onTakeAppointment?: (appointmentId: string) => Promise<boolean>
  onStatusUpdate?: (appointmentId: string, newStatus: AppointmentStatus) => Promise<boolean>
}

export function EmployeeAppointmentCard({ 
  appointment, 
  isAssigned, 
  onTakeAppointment,
  onStatusUpdate
}: EmployeeAppointmentCardProps) {
  const [taking, setTaking] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)


  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':')
    const date = new Date()
    date.setHours(parseInt(hours), parseInt(minutes))
    return date.toLocaleTimeString('es-CO', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value)
  }

  const handleTakeAppointment = async () => {
    if (!onTakeAppointment) return

    setTaking(true)
    const success = await onTakeAppointment(appointment.id)
    if (!success) {
      // Error handling is done in the hook, just reset loading state
    }
    setTaking(false)
  }

  const handleStatusUpdate = async (newStatus: AppointmentStatus) => {
    if (!onStatusUpdate) return

    setUpdatingStatus(true)
    const success = await onStatusUpdate(appointment.id, newStatus)
    if (!success) {
      // Error handling is done in the hook
    }
    setUpdatingStatus(false)
  }

  // Determine available status transitions for employees
  const getAvailableTransitions = (): AppointmentStatus[] => {
    if (!isAssigned) return []
    
    switch (appointment.status) {
      case 'assigned':
        return ['in_progress']
      case 'confirmed':
        return ['in_progress']
      case 'in_progress':
        return ['completed']
      default:
        return []
    }
  }

  const availableTransitions = getAvailableTransitions()

  return (
    <div className={`rounded-lg shadow-sm border p-4 transition-all hover:shadow-md ${
      isAssigned 
        ? 'bg-blue-50 border-blue-200' 
        : 'bg-green-50 border-green-200'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
            isAssigned ? 'bg-blue-100' : 'bg-green-100'
          }`}>
            <Car className={`w-5 h-5 ${isAssigned ? 'text-blue-600' : 'text-green-600'}`} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">
              {appointment.customer_name}
            </h3>
            <p className="text-xs text-gray-500">
              Placa: {appointment.vehicle_plate}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <StatusBadge status={appointment.status} size="sm" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        {/* Service Info */}
        <div className="space-y-1">
          <h4 className="text-xs font-medium text-gray-700 mb-1">Servicio</h4>
          <div className="flex items-center space-x-1 text-xs">
            <Car className="w-3 h-3 text-gray-500" />
            <span className="text-gray-700">{appointment.service_name}</span>
          </div>
          <div className="flex items-center space-x-1 text-xs">
            <DollarSign className="w-3 h-3 text-green-500" />
            <span className="text-green-600 font-medium">
              {formatCurrency(appointment.service_price)}
            </span>
          </div>
          <div className="flex items-center space-x-1 text-xs">
            <Clock className="w-3 h-3 text-gray-500" />
            <span className="text-gray-600">{appointment.service_duration} min</span>
          </div>
        </div>

        {/* Time & Location */}
        <div className="space-y-1">
          <h4 className="text-xs font-medium text-gray-700 mb-1">Programación</h4>
          <div className="flex items-center space-x-1 text-xs">
            <Clock className="w-3 h-3 text-gray-500" />
            <span className="text-gray-700">{formatTime(appointment.appointment_time)}</span>
          </div>
          <div className="flex items-center space-x-1 text-xs">
            <MapPin className="w-3 h-3 text-gray-500" />
            <span className="text-gray-700">{appointment.wash_point_name}</span>
          </div>
          <div className="flex items-center space-x-1 text-xs">
            <Phone className="w-3 h-3 text-gray-500" />
            <span className="text-gray-600">{appointment.customer_phone}</span>
          </div>
        </div>
      </div>


      {/* Comments */}
      {appointment.comments && (
        <div className="mb-3 p-2 bg-white/50 rounded text-xs">
          <div className="flex items-start space-x-1">
            <MessageSquare className="w-3 h-3 text-gray-500 mt-0.5 flex-shrink-0" />
            <div>
              <span className="font-medium text-gray-700">Comentarios:</span>
              <p className="text-gray-600 mt-1">{appointment.comments}</p>
            </div>
          </div>
        </div>
      )}

      {/* Actions Section */}
      <div className="pt-3 border-t border-gray-100">
        {/* Action Button for Available Appointments */}
        {!isAssigned && onTakeAppointment && (
          <button
            onClick={handleTakeAppointment}
            disabled={taking}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {taking ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Tomando...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Tomar Cita</span>
              </>
            )}
          </button>
        )}

        {/* Status Update Buttons for Assigned Appointments */}
        {isAssigned && onStatusUpdate && (
          <div className="space-y-2">
            {/* Botón para marcar como En Proceso */}
            {(appointment.status === 'assigned' || appointment.status === 'confirmed') && (
              <button
                onClick={() => handleStatusUpdate('in_progress')}
                disabled={updatingStatus}
                className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-sm font-medium text-orange-700 bg-orange-50 border border-orange-200 rounded-lg hover:bg-orange-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {updatingStatus ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Actualizando...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Marcar como En Proceso</span>
                  </>
                )}
              </button>
            )}

            {/* Botón para marcar como Completado */}
            {appointment.status === 'in_progress' && (
              <button
                onClick={() => handleStatusUpdate('completed')}
                disabled={updatingStatus}
                className="w-full flex items-center justify-center space-x-2 px-3 py-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {updatingStatus ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Actualizando...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4" />
                    <span>Marcar como Completado</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}

        {/* Info for Assigned Appointments without actions */}
        {isAssigned && appointment.status !== 'assigned' && appointment.status !== 'confirmed' && appointment.status !== 'in_progress' && (
          <div className="flex items-center justify-center space-x-2 text-sm text-blue-700">
            <UserPlus className="w-4 h-4" />
            <span className="font-medium">Asignada a ti</span>
          </div>
        )}
      </div>
    </div>
  )
}