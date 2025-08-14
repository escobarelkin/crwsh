import React from 'react'
import { 
  Clock, 
  CheckCircle, 
  UserCheck, 
  Play, 
  DollarSign, 
  XCircle,
  AlertCircle
} from 'lucide-react'
import { AppointmentStatus } from '../../types/appointment'
import { APPOINTMENT_STATUS_LABELS } from '../../types/employee'

interface StatusMetricsProps {
  statusCounts: Record<AppointmentStatus, number>
}

export function StatusMetrics({ statusCounts }: StatusMetricsProps) {
  const metrics = [
    {
      status: 'request_received' as AppointmentStatus,
      icon: AlertCircle,
      color: 'blue'
    },
    {
      status: 'confirmed' as AppointmentStatus,
      icon: CheckCircle,
      color: 'green'
    },
    {
      status: 'assigned' as AppointmentStatus,
      icon: UserCheck,
      color: 'purple'
    },
    {
      status: 'in_progress' as AppointmentStatus,
      icon: Play,
      color: 'orange'
    },
    {
      status: 'completed' as AppointmentStatus,
      icon: CheckCircle,
      color: 'emerald'
    },
    {
      status: 'paid' as AppointmentStatus,
      icon: DollarSign,
      color: 'teal'
    },
    {
      status: 'cancelled' as AppointmentStatus,
      icon: XCircle,
      color: 'red'
    }
  ]

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-500 text-blue-600 bg-blue-50',
      green: 'bg-green-500 text-green-600 bg-green-50',
      purple: 'bg-purple-500 text-purple-600 bg-purple-50',
      orange: 'bg-orange-500 text-orange-600 bg-orange-50',
      emerald: 'bg-emerald-500 text-emerald-600 bg-emerald-50',
      teal: 'bg-teal-500 text-teal-600 bg-teal-50',
      red: 'bg-red-500 text-red-600 bg-red-50'
    }
    return colors[color as keyof typeof colors] || colors.blue
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
      {metrics.map((metric) => {
        const colorClasses = getColorClasses(metric.color).split(' ')
        const iconBg = colorClasses[0]
        const textColor = colorClasses[1]
        const cardBg = colorClasses[2]
        const count = statusCounts[metric.status] || 0

        return (
          <div
            key={metric.status}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-white/20 shadow-lg hover:shadow-xl transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs font-medium text-gray-700 mb-2">
                  {APPOINTMENT_STATUS_LABELS[metric.status]}
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {count}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}