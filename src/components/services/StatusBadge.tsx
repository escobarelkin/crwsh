import React from 'react'
import { AppointmentStatus } from '../../types/appointment'
import { APPOINTMENT_STATUS_LABELS, APPOINTMENT_STATUS_COLORS } from '../../types/employee'

interface StatusBadgeProps {
  status: AppointmentStatus
  size?: 'sm' | 'md' | 'lg'
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const colors = APPOINTMENT_STATUS_COLORS[status] || {
    bg: 'bg-gray-100',
    text: 'text-gray-800',
    border: 'border-gray-300'
  }
  const label = APPOINTMENT_STATUS_LABELS[status] || 'Estado Desconocido'

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-2 text-base'
  }

  return (
    <span className={`
      inline-flex items-center font-medium rounded-full border
      ${colors.bg} ${colors.text} ${colors.border}
      ${sizeClasses[size]}
    `}>
      {label}
    </span>
  )
}