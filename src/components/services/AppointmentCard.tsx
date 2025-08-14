import React, { useState } from 'react'
import { 
  Clock, 
  User, 
  Phone, 
  Car, 
  MapPin, 
  DollarSign, 
  Calendar,
  UserPlus,
  ExternalLink,
  MessageSquare,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { AppointmentWithDetails } from '../../types/employee'
import { AppointmentStatus } from '../../types/appointment'
import { APPOINTMENT_STATUS_LABELS, APPOINTMENT_STATUS_COLORS, STATUS_TRANSITIONS } from '../../types/employee'
import { StatusBadge } from './StatusBadge'
import { AssignEmployeeModal } from './AssignEmployeeModal'

interface AppointmentCardProps {
  appointment: AppointmentWithDetails
  onStatusUpdate: (appointmentId: string, status: AppointmentStatus) => Promise<boolean>
  onEmployeeAssign: (appointmentId: string, employeeId: string) => Promise<boolean>
  canEdit: boolean
}

export function AppointmentCard({ 
  appointment, 
  onStatusUpdate, 
  onEmployeeAssign, 
  canEdit 
}: AppointmentCardProps) {
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [updating, setUpdating] = useState(false)

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number)
    const date = new Date(year, month - 1, day, 12, 0, 0)
    return date.toLocaleDateString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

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

  const handleStatusChange = async (newStatus: AppointmentStatus) => {
    setUpdating(true)
    await onStatusUpdate(appointment.id, newStatus)
    setUpdating(false)
  }

  const handleEmployeeAssign = async (employeeId: string) => {
    const success = await onEmployeeAssign(appointment.id, employeeId)
    if (success) {
      setShowAssignModal(false)
    }
  }

  const getTrackingUrl = () => {
    return `${window.location.origin}/track/${appointment.id}`
  }

  const openTrackingLink = () => {
    window.open(getTrackingUrl(), '_blank')
  }

  const availableTransitions = STATUS_TRANSITIONS[appointment.status] || []

  return (
    <>
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-6 hover:shadow-xl transition-all duration-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Car className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {appointment.customer_name}
              </h3>
              <p className="text-sm text-gray-500">
                Placa: {appointment.vehicle_plate}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <StatusBadge status={appointment.status} />
            <button
              onClick={openTrackingLink}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
              title="Abrir seguimiento"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {/* Service Details */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Servicio</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span>{appointment.service_name}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <DollarSign className="w-4 h-4 text-green-500" />
                <span>{formatCurrency(appointment.service_price)}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Clock className="w-4 h-4 text-gray-500" />
                <span>{appointment.service_duration} min</span>
              </div>
            </div>
          </div>

          {/* Schedule Details */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Programación</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span>{formatDate(appointment.appointment_date)}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <Clock className="w-4 h-4 text-gray-500" />
                <span>{formatTime(appointment.appointment_time)}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span>{appointment.wash_point_name}</span>
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="font-medium text-gray-900">Contacto</h4>
            <div className="space-y-2">
              <div className="flex items-center space-x-2 text-sm">
                <Phone className="w-4 h-4 text-gray-500" />
                <span>{appointment.customer_phone}</span>
              </div>
              {appointment.customer_email && (
                <div className="flex items-center space-x-2 text-sm">
                  <User className="w-4 h-4 text-gray-500" />
                  <span>{appointment.customer_email}</span>
                </div>
              )}
              {appointment.assigned_employee_name && (
                <div className="flex items-center space-x-2 text-sm">
                  <UserPlus className="w-4 h-4 text-purple-500" />
                  <span>Asignado: {appointment.assigned_employee_name}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Comments */}
        {appointment.comments && (
          <div className="mb-6 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-start space-x-2">
              <MessageSquare className="w-4 h-4 text-gray-500 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-gray-700">Comentarios:</p>
                <p className="text-sm text-gray-600">{appointment.comments}</p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        {canEdit && (
          <div className="flex flex-wrap gap-2 pt-4 border-t border-gray-200">
            {/* Quick Action Buttons for request_received status */}
            {appointment.status === 'request_received' ? (
              <div className="flex flex-wrap gap-2 w-full">
                <button
                  onClick={() => handleStatusChange('confirmed')}
                  disabled={updating}
                  className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{updating ? 'Confirmando...' : 'Confirmar Cita'}</span>
                </button>
                
                <button
                  onClick={() => handleStatusChange('cancelled')}
                  disabled={updating}
                  className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <XCircle className="w-4 h-4" />
                  <span>{updating ? 'Cancelando...' : 'Cancelar Cita'}</span>
                </button>
                
                {/* Assign Employee Button for request_received */}
                {!appointment.assigned_employee_id && (
                  <button
                    onClick={() => setShowAssignModal(true)}
                    className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Asignar Empleado</span>
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Cancel button for other statuses (except already cancelled or completed) */}
                {appointment.status !== 'cancelled' && 
                 appointment.status !== 'completed' && 
                 appointment.status !== 'paid' && 
                 appointment.status !== 'in_progress' && (
                  <button
                    onClick={() => handleStatusChange('cancelled')}
                    disabled={updating}
                    className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>{updating ? 'Cancelando...' : 'Cancelar Cita'}</span>
                  </button>
                )}

                {/* Status Change Buttons */}
                {availableTransitions.map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    disabled={updating}
                    className={`
                      px-3 py-2 text-sm font-medium rounded-lg transition-colors
                      ${APPOINTMENT_STATUS_COLORS[status].bg} 
                      ${APPOINTMENT_STATUS_COLORS[status].text}
                      border ${APPOINTMENT_STATUS_COLORS[status].border}
                      hover:opacity-80 disabled:opacity-50 disabled:cursor-not-allowed
                    `}
                  >
                    {updating ? 'Actualizando...' : `Marcar como ${APPOINTMENT_STATUS_LABELS[status]}`}
                  </button>
                ))}

                {/* Assign Employee Button for other statuses */}
                {!appointment.assigned_employee_id && 
                 appointment.status !== 'cancelled' && 
                 appointment.status !== 'in_progress' && 
                 appointment.status !== 'completed' && 
                 appointment.status !== 'paid' && (
                  <button
                    onClick={() => setShowAssignModal(true)}
                    className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Asignar Empleado</span>
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Assign Employee Modal */}
      {showAssignModal && (
        <AssignEmployeeModal
          appointment={appointment}
          onAssign={handleEmployeeAssign}
          onClose={() => setShowAssignModal(false)}
        />
      )}
    </>
  )
}