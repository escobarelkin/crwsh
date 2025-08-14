import React from 'react'
import { Filter } from 'lucide-react'
import { AppointmentStatus } from '../../types/appointment'
import { APPOINTMENT_STATUS_LABELS } from '../../types/employee'

interface StatusFilterProps {
  selectedStatus: AppointmentStatus | undefined
  onStatusChange: (status: AppointmentStatus | undefined) => void
}

export function StatusFilter({ selectedStatus, onStatusChange }: StatusFilterProps) {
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
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        <Filter className="w-4 h-4 inline mr-1" />
        Estado
      </label>
      
      <select
        value={selectedStatus || ''}
        onChange={(e) => onStatusChange(e.target.value as AppointmentStatus || undefined)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      >
        <option value="">Todos los estados</option>
        {statusOptions.slice(1).map((status) => (
          <option key={status} value={status}>
            {APPOINTMENT_STATUS_LABELS[status!]}
          </option>
        ))}
      </select>
    </div>
  )
}