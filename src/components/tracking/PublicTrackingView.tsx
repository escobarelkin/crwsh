import React from 'react'
import { useParams } from 'react-router-dom'
import { useAppointmentTracking } from '../../hooks/useAppointmentTracking'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  DollarSign, 
  User, 
  Car,
  CheckCircle,
  AlertCircle,
  Loader2,
  Building2
} from 'lucide-react'
import { AppointmentStatus } from '../../types/appointment'

const STATUS_STEPS: { status: AppointmentStatus; label: string; description: string }[] = [
  {
    status: 'request_received',
    label: 'Solicitud Recibida',
    description: 'Hemos recibido tu solicitud de cita'
  },
  {
    status: 'confirmed',
    label: 'Cita Confirmada',
    description: 'Tu cita ha sido confirmada'
  },
  {
    status: 'assigned',
    label: 'Empleado Asignado',
    description: 'Un empleado ha sido asignado a tu servicio'
  },
  {
    status: 'in_progress',
    label: 'Servicio en Proceso',
    description: 'Tu vehículo está siendo atendido'
  },
  {
    status: 'completed',
    label: 'Servicio Completado',
    description: 'El servicio ha sido completado exitosamente'
  },
  {
    status: 'paid',
    label: 'Pago Procesado',
    description: 'El pago ha sido procesado'
  }
]

export function PublicTrackingView() {
  const { appointmentId } = useParams<{ appointmentId: string }>()
  const { appointment, loading, error } = useAppointmentTracking(appointmentId || null)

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

  const getCurrentStepIndex = () => {
    if (!appointment) return -1
    if (appointment.status === 'cancelled') return -1
    return STATUS_STEPS.findIndex(step => step.status === appointment.status)
  }

  const currentStepIndex = getCurrentStepIndex()

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
          <p className="text-blue-600">Cargando información de la cita...</p>
        </div>
      </div>
    )
  }

  if (error || !appointment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md w-full">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center mx-auto mb-6 shadow-lg">
              <AlertCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Cita No Encontrada
            </h2>
            <p className="text-gray-600 mb-8">
              {error || 'La cita que buscas no existe o ha sido eliminada.'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  const isCancelled = appointment.status === 'cancelled'

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">
                  {appointment.workspace?.name || 'Seguimiento de Cita'}
                </h1>
                <p className="text-sm text-gray-500">Seguimiento en tiempo real</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="px-4 py-6 max-w-md mx-auto lg:max-w-4xl">
        {/* Appointment Details Card */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 mb-6">
          <div className="p-6 border-b border-white/20">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Detalles de tu Cita
            </h2>
            <p className="text-gray-600">
              Información completa de tu servicio programado
            </p>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Service Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Servicio</h3>
                
                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-gray-900">{appointment.service_name}</p>
                    <p className="text-sm text-gray-500">Servicio solicitado</p>
                  </div>

                  <div>
                    <p className="font-medium text-gray-900">
                      {formatCurrency(appointment.service_price)}
                    </p>
                    <p className="text-sm text-gray-500">Precio del servicio</p>
                  </div>

                  <div>
                    <p className="font-medium text-gray-900">
                      {appointment.service_duration} minutos
                    </p>
                    <p className="text-sm text-gray-500">Duración estimada</p>
                  </div>
                </div>
              </div>

              {/* Schedule & Contact */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Programación</h3>
                
                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-gray-900">
                      {formatDate(appointment.appointment_date)}
                    </p>
                    <p className="text-sm text-gray-500">Fecha de la cita</p>
                  </div>

                  <div>
                    <p className="font-medium text-gray-900">
                      {formatTime(appointment.appointment_time)}
                    </p>
                    <p className="text-sm text-gray-500">Hora programada</p>
                  </div>

                  <div>
                    <p className="font-medium text-gray-900">{appointment.wash_point_name}</p>
                    <p className="text-sm text-gray-500">Punto de servicio</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer & Vehicle Info */}
            <div className="mt-4 pt-4 border-t border-white/20">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="font-medium text-gray-900">{appointment.customer_name}</p>
                  <p className="text-sm text-gray-500">Cliente</p>
                </div>

                <div>
                  <p className="font-medium text-gray-900">{appointment.vehicle_plate}</p>
                  <p className="text-sm text-gray-500">Placa del vehículo</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Timeline */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 mb-6">
          <div className="p-6 border-b border-white/20">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Estado de tu Cita
            </h2>
            <p className="text-gray-600">
              Seguimiento en tiempo real del progreso de tu servicio
            </p>
          </div>

          <div className="p-6">
            {isCancelled ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <AlertCircle className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-red-900 mb-2">
                  Cita Cancelada
                </h3>
                <p className="text-red-600">
                  Esta cita ha sido cancelada. Si tienes dudas, contacta al establecimiento.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {STATUS_STEPS.map((step, index) => {
                  const isCompleted = index <= currentStepIndex
                  const isCurrent = index === currentStepIndex
                  const isUpcoming = index > currentStepIndex

                  return (
                    <div key={step.status} className="flex items-start space-x-4">
                      <div className="flex-shrink-0">
                        <div className={`
                          w-10 h-10 rounded-full flex items-center justify-center border-2 shadow-lg
                          ${isCompleted 
                            ? 'bg-gradient-to-r from-green-600 to-green-700 border-green-600' 
                            : isCurrent 
                              ? 'bg-gradient-to-r from-blue-600 to-blue-700 border-blue-600' 
                              : 'bg-gray-100 border-gray-300'
                          }
                        `}>
                          {isCompleted ? (
                            <CheckCircle className="w-5 h-5 text-white" />
                          ) : (
                            <div className={`
                              w-3 h-3 rounded-full
                              ${isCurrent ? 'bg-white' : 'bg-gray-400'}
                            `} />
                          )}
                        </div>
                      </div>

                      <div className="flex-1 min-w-0">
                        <h3 className={`
                          text-lg font-semibold
                          ${isCompleted ? 'text-green-900' : isCurrent ? 'text-blue-900' : 'text-gray-500'}
                        `}>
                          {step.label}
                        </h3>
                        <p className={`
                          text-sm mt-1
                          ${isCompleted ? 'text-green-700' : isCurrent ? 'text-blue-700' : 'text-gray-500'}
                        `}>
                          {step.description}
                        </p>
                        {isCurrent && (
                          <div className="mt-2">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100/80 text-blue-800">
                              Estado Actual
                            </span>
                          </div>
                        )}
                      </div>

                      {index < STATUS_STEPS.length - 1 && (
                        <div className={`
                          absolute left-5 mt-10 w-0.5 h-6
                          ${isCompleted ? 'bg-gradient-to-b from-green-600 to-green-700' : 'bg-gray-300'}
                        `} style={{ marginLeft: '1.25rem' }} />
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Contact Information */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
          <div className="p-6 border-b border-white/20">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              Información de Contacto
            </h2>
            <p className="text-gray-600">
              ¿Tienes dudas? Contacta directamente al establecimiento
            </p>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {appointment.workspace?.phone && (
                <div>
                  <p className="font-medium text-gray-900">{appointment.workspace.phone}</p>
                  <p className="text-sm text-gray-500">Teléfono</p>
                </div>
              )}

              {appointment.workspace?.address && (
                <div>
                  <p className="font-medium text-gray-900">{appointment.workspace.address}</p>
                  <p className="text-sm text-gray-500">Dirección</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}