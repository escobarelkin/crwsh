import React from 'react'
import { Calendar } from 'lucide-react'
import { AppointmentStatus } from '../../types/appointment'
import { APPOINTMENT_STATUS_LABELS } from '../../types/employee'

interface DateFilterProps {
  selectedDate: string
  onDateChange: (date: string) => void
  selectedStatus: AppointmentStatus | undefined
  onStatusChange: (status: AppointmentStatus | undefined) => void
}

export function DateFilter({ selectedDate, onDateChange, selectedStatus, onStatusChange }: DateFilterProps) {
  const today = new Date().toISOString().split('T')[0]
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  const quickFilters = [
    { label: 'Ayer', value: yesterday },
    { label: 'Hoy', value: today },
    { label: 'Mañana', value: tomorrow }
  ]

  const statusOptions: (AppointmentStatus | undefined)[] = [
    undefined,
    'request_received',
    'confirmed',
    'assigned',
    'in_progress',
    'completed',
    'paid',
    'cancelled'
  ]

  return (
    <div className="space-y-6">
      {/* Date Filter */}
      <div>
        <label className="block text-sm font-bold text-gray-900 mb-3">
          <Calendar className="w-4 h-4 inline mr-1" />
          Fecha
        </label>
        
        <div className="space-y-3">
          {/* Quick Filters */}
          <div className="flex space-x-2">
            {quickFilters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => onDateChange(filter.value)}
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
            onChange={(e) => onDateChange(e.target.value)}
            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/60"
          />
        </div>
      </div>

      {/* Status Filter */}
      <div>
        <label className="block text-sm font-bold text-gray-900 mb-3">
          Estado
        </label>
        
        <select
          value={selectedStatus || ''}
          onChange={(e) => onStatusChange(e.target.value as AppointmentStatus || undefined)}
          className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white/60"
        >
          <option value="">Todos los estados</option>
          {statusOptions.slice(1).map((status) => (
            <option key={status} value={status}>
              {APPOINTMENT_STATUS_LABELS[status!]}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}