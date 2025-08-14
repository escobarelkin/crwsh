import React, { useState } from 'react'
import { Check, Calendar, Clock, User, Phone, Mail, Car, DollarSign, MapPin, ArrowLeft, Loader2, ExternalLink, Copy } from 'lucide-react'
import { Workspace } from '../../../types/database'
import { WorkspaceService, WorkspaceWashPoint } from '../../../types/business'
import { BookingFormData, Appointment } from '../../../types/appointment'

interface ConfirmationProps {
  workspace: Workspace
  services: WorkspaceService[]
  washPoints: WorkspaceWashPoint[]
  formData: BookingFormData
  onConfirm: () => Promise<Appointment | null>
  onBack: () => void
  onReset: () => void
  loading: boolean
  error: string | null
}

export function Confirmation({
  workspace,
  services,
  washPoints,
  formData,
  onConfirm,
  onBack,
  onReset,
  loading,
  error
}: ConfirmationProps) {
  const [appointment, setAppointment] = useState<Appointment | null>(null)
  const [trackingLinkCopied, setTrackingLinkCopied] = useState(false)

  const service = services.find(s => s.id === formData.serviceId)
  const washPoint = washPoints.find(wp => wp.id === formData.washPointId)

  const handleConfirm = async () => {
    const result = await onConfirm()
    if (result) {
      setAppointment(result)
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value)
  }

  const formatDate = (dateStr: string) => {
    // Parse date string manually to avoid timezone issues
    const [year, month, day] = dateStr.split('-').map(Number)
    const date = new Date(year, month - 1, day, 12, 0, 0) // Noon to avoid timezone shifts
    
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

  const getTrackingUrl = () => {
    if (!appointment) return ''
    return `${window.location.origin}/track/${appointment.id}`
  }

  const handleCopyTrackingLink = async () => {
    const trackingUrl = getTrackingUrl()
    try {
      await navigator.clipboard.writeText(trackingUrl)
      setTrackingLinkCopied(true)
      setTimeout(() => setTrackingLinkCopied(false), 2000)
    } catch (err) {
      console.error('Error copying to clipboard:', err)
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = trackingUrl
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setTrackingLinkCopied(true)
      setTimeout(() => setTrackingLinkCopied(false), 2000)
    }
  }

  const handleOpenTrackingLink = () => {
    const trackingUrl = getTrackingUrl()
    window.open(trackingUrl, '_blank')
  }

  // Success state
  if (appointment) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Check className="w-8 h-8 text-white" />
          </div>
          
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            ¡Cita Agendada Exitosamente!
          </h2>
          
          <p className="text-gray-600 mb-8">
            Tu cita ha sido registrada. Te contactaremos pronto para confirmar los detalles.
          </p>

          <div className="bg-green-50/80 border border-green-200 rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-green-900 mb-4">Resumen de tu Cita</h3>
            <div className="space-y-2 text-sm text-green-800">
              <p><strong>Servicio:</strong> {service?.name}</p>
              <p><strong>Fecha:</strong> {formatDate(formData.appointmentDate)}</p>
              <p><strong>Hora:</strong> {formatTime(formData.appointmentTime)}</p>
              <p><strong>Punto de Lavado:</strong> {washPoint?.name}</p>
              <p><strong>Cliente:</strong> {formData.customerName}</p>
              <p><strong>Vehículo:</strong> {formData.vehiclePlate}</p>
              <p><strong>Total:</strong> {formatCurrency(service?.price || 0)}</p>
            </div>
          </div>

          {/* Tracking Link Section */}
          <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-blue-900 mb-4 flex items-center">
              <ExternalLink className="w-5 h-5 mr-2" />
              Link de Seguimiento
            </h3>
            <p className="text-blue-800 text-sm mb-4">
              Usa este enlace para hacer seguimiento en tiempo real del estado de tu cita:
            </p>
            
            {/* URL Display */}
            <div className="bg-white/80 border border-blue-200 rounded-xl p-3 mb-4">
              <code className="text-sm text-blue-700 break-all">
                {getTrackingUrl()}
              </code>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleCopyTrackingLink}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95 flex-1"
              >
                {trackingLinkCopied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copiar Link</span>
                  </>
                )}
              </button>

              <button
                onClick={handleOpenTrackingLink}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-100/80 hover:bg-blue-200/80 text-blue-700 font-medium rounded-xl transition-all transform hover:scale-105 active:scale-95 flex-1"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Abrir Seguimiento</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <button
              onClick={onReset}
              className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95"
            >
              Agendar Otra Cita
            </button>
            
            <p className="text-sm text-gray-500">
              Guarda el link de seguimiento para consultar el estado de tu cita en cualquier momento.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
      <div className="p-6 border-b border-white/20">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Confirmar Reserva
        </h2>
        <p className="text-gray-600">
          Revisa los detalles de tu cita antes de confirmar
        </p>
      </div>

      <div className="p-6">
        {error && (
          <div className="mb-6 p-4 bg-red-50/80 border border-red-200 rounded-xl">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Service Details */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Detalles del Servicio</h3>
              
              <div className="bg-gray-50/80 rounded-xl p-4 space-y-3">
                <div className="flex items-center space-x-3">
                  <MapPin className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">{workspace.name}</p>
                    {workspace.address && (
                      <p className="text-sm text-gray-600">{workspace.address}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="font-medium text-gray-900">
                      {formatDate(formData.appointmentDate)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {formatTime(formData.appointmentTime)} - {washPoint?.name}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="font-medium text-gray-900">{service?.name}</p>
                    <p className="text-sm text-gray-600">
                      {formatCurrency(service?.price || 0)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Customer Details */}
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Información del Cliente</h3>
              
              <div className="bg-gray-50/80 rounded-xl p-4 space-y-3">
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">{formData.customerName}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">{formData.customerPhone}</p>
                  </div>
                </div>

                {formData.customerEmail && (
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-gray-500" />
                    <div>
                      <p className="font-medium text-gray-900">{formData.customerEmail}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-3">
                  <Car className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="font-medium text-gray-900">Placa: {formData.vehiclePlate}</p>
                  </div>
                </div>

                {formData.comments && (
                  <div className="pt-3 border-t border-white/20">
                    <p className="text-sm text-gray-600">
                      <strong>Comentarios:</strong> {formData.comments}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Total */}
        <div className="mt-8 p-4 bg-blue-50/80 border border-blue-200 rounded-xl">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold text-blue-900">Total a Pagar:</span>
            <span className="text-2xl font-bold text-blue-900">
              {formatCurrency(service?.price || 0)}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-white/20">
          <button
            onClick={onBack}
            disabled={loading}
            className="flex items-center space-x-2 px-6 py-3 text-gray-600 hover:text-gray-800 hover:bg-gray-50/80 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl transition-all transform hover:scale-105 active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Anterior</span>
          </button>

          <button
            onClick={handleConfirm}
            disabled={loading}
            className="flex items-center space-x-2 px-8 py-3 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-green-400 disabled:to-green-500 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Confirmando...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Confirmar Cita</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}