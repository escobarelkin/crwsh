import React from 'react'
import { User, Phone, Mail, Car, MessageSquare, ArrowLeft, ArrowRight } from 'lucide-react'
import { BookingFormData } from '../../../types/appointment'

interface CustomerInfoProps {
  formData: BookingFormData
  onUpdateData: (updates: Partial<BookingFormData>) => void
  onNext: () => void
  onBack: () => void
  isValid: boolean
}

export function CustomerInfo({ formData, onUpdateData, onNext, onBack, isValid }: CustomerInfoProps) {
  const handleInputChange = (field: keyof BookingFormData, value: string) => {
    onUpdateData({ [field]: value })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isValid) {
      onNext()
    }
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
      <div className="p-6 border-b border-white/20">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Información del Cliente
        </h2>
        <p className="text-gray-600">
          Completa tus datos para confirmar la reserva
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Customer Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="w-4 h-4 inline mr-1" />
              Nombre Completo *
            </label>
            <input
              type="text"
              value={formData.customerName}
              onChange={(e) => handleInputChange('customerName', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white/80"
              placeholder="Ingresa tu nombre completo"
              required
            />
          </div>

          {/* Customer Phone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="w-4 h-4 inline mr-1" />
              Teléfono *
            </label>
            <input
              type="tel"
              value={formData.customerPhone}
              onChange={(e) => handleInputChange('customerPhone', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white/80"
              placeholder="Ej: +57 300 123 4567"
              required
            />
          </div>

          {/* Customer Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="w-4 h-4 inline mr-1" />
              Correo Electrónico (Opcional)
            </label>
            <input
              type="email"
              value={formData.customerEmail}
              onChange={(e) => handleInputChange('customerEmail', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white/80"
              placeholder="tu@email.com"
            />
          </div>

          {/* Vehicle Plate */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Car className="w-4 h-4 inline mr-1" />
              Placa del Vehículo *
            </label>
            <input
              type="text"
              value={formData.vehiclePlate}
              onChange={(e) => handleInputChange('vehiclePlate', e.target.value.toUpperCase())}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white/80 uppercase"
              placeholder="ABC123"
              maxLength={6}
              required
            />
          </div>
        </div>

        {/* Comments */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MessageSquare className="w-4 h-4 inline mr-1" />
            Comentarios Adicionales (Opcional)
          </label>
          <textarea
            value={formData.comments}
            onChange={(e) => handleInputChange('comments', e.target.value)}
            rows={3}
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white/80 resize-none"
            placeholder="Alguna solicitud especial o comentario sobre tu vehículo..."
          />
        </div>

        {/* Required fields notice */}
        <div className="mt-6 p-4 bg-blue-50/80 border border-blue-200 rounded-xl">
          <p className="text-sm text-blue-800">
            <span className="font-medium">Nota:</span> Los campos marcados con (*) son obligatorios.
          </p>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-white/20">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center space-x-2 px-6 py-3 text-gray-600 hover:text-gray-800 hover:bg-gray-50/80 rounded-xl transition-all transform hover:scale-105 active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Anterior</span>
          </button>

          <button
            type="submit"
            disabled={!isValid}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95"
          >
            <span>Siguiente</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  )
}