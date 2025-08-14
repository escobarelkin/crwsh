import React from 'react'
import { Clock, DollarSign, Wrench } from 'lucide-react'
import { WorkspaceService } from '../../../types/business'

interface ServiceSelectionProps {
  services: WorkspaceService[]
  selectedServiceId: string
  onServiceSelect: (serviceId: string) => void
}

export function ServiceSelection({ services, selectedServiceId, onServiceSelect }: ServiceSelectionProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value)
  }

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}min` : `${hours}h`
  }

  if (services.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-8">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
            <Wrench className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No hay servicios disponibles
          </h3>
          <p className="text-gray-500">
            Este workspace no tiene servicios activos en este momento.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 w-full">
      <div className="p-6 border-b border-white/20">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Selecciona un Servicio
        </h2>
        <p className="text-gray-600">
          Elige el servicio que deseas agendar
        </p>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 gap-4 w-full">
          {services.map((service) => (
            <button
              key={service.id}
              onClick={() => onServiceSelect(service.id)}
              className={`
                p-4 sm:p-6 rounded-2xl border-2 text-left transition-all hover:shadow-lg transform hover:scale-105 active:scale-95 w-full
                ${selectedServiceId === service.id
                  ? 'border-blue-500 bg-blue-50/80 shadow-lg'
                  : 'border-white/40 bg-white/60 hover:border-blue-300 hover:bg-white/80'
                }
              `}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 break-words">
                    {service.name}
                  </h3>
                  {service.description && (
                    <p className="text-gray-600 text-sm mb-3 break-words">
                      {service.description}
                    </p>
                  )}
                </div>
                <div className="ml-4 flex-shrink-0">
                  <Wrench className={`
                    w-8 h-8
                    ${selectedServiceId === service.id ? 'text-blue-600' : 'text-gray-500'}
                  `} />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="flex items-center space-x-2 sm:space-x-4">
                  <div className="flex items-center space-x-1 text-green-600">
                    <DollarSign className="w-4 h-4" />
                    <span className="font-semibold text-sm sm:text-base">
                      {formatCurrency(service.price)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-500">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm">
                      {formatDuration(service.duration_minutes)}
                    </span>
                  </div>
                </div>
                
                {selectedServiceId === service.id && (
                  <div className="flex items-center space-x-1 text-blue-600 self-start sm:self-center">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <span className="text-sm font-medium">Seleccionado</span>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}