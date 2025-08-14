import React from 'react'
import { Car, DollarSign, Users, TrendingUp } from 'lucide-react'
import { WorkspaceStat } from '../../types/workspace'

interface WorkspaceStatsProps {
  stats: WorkspaceStat[]
  onNavigateToAppointments?: () => void
  onNavigateToEmployees?: () => void
}

export function WorkspaceStats({ stats, onNavigateToAppointments, onNavigateToEmployees }: WorkspaceStatsProps) {
  const getStatValue = (metricName: string): number => {
    const stat = stats.find(s => s.metric_name === metricName)
    return stat ? Number(stat.value) : 0
  }

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(value)
  }

  const statCards = [
    {
      title: 'Autos Hoy',
      value: getStatValue('cars_washed_today'),
      icon: Car,
      color: 'blue',
      format: (val: number) => val.toString(),
      clickable: true,
      onClick: onNavigateToAppointments
    },
    {
      title: 'Ingresos Hoy',
      value: getStatValue('revenue_today'),
      icon: DollarSign,
      color: 'green',
      format: formatCurrency,
      clickable: false
    },
    {
      title: 'Autos Este Mes',
      value: getStatValue('cars_washed_month'),
      icon: TrendingUp,
      color: 'purple',
      format: (val: number) => val.toString(),
      clickable: false
    },
    {
      title: 'Empleados Activos',
      value: getStatValue('active_employees'),
      icon: Users,
      color: 'orange',
      format: (val: number) => val.toString(),
      clickable: true,
      onClick: onNavigateToEmployees
    }
  ]

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-500 text-blue-600 bg-blue-50',
      green: 'bg-green-500 text-green-600 bg-green-50',
      purple: 'bg-purple-500 text-purple-600 bg-purple-50',
      orange: 'bg-orange-500 text-orange-600 bg-orange-50'
    }
    return colors[color as keyof typeof colors] || colors.blue
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((card) => {
        const colorClasses = getColorClasses(card.color).split(' ')
        const iconBg = colorClasses[0]
        const textColor = colorClasses[1]
        const cardBg = colorClasses[2]
        const isClickable = card.clickable && card.onClick

        return (
          <div 
            key={card.title}
            className={`
              ${cardBg} rounded-xl p-4 sm:p-6 border border-gray-100 
              ${isClickable ? 'cursor-pointer hover:shadow-md transition-all duration-200 hover:scale-105' : ''}
            `}
            onClick={isClickable ? card.onClick : undefined}
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-600 mb-1">
                  {card.title}
                </p>
                <p className={`text-2xl sm:text-3xl font-bold ${textColor}`}>
                  {card.format(card.value)}
                </p>
                {isClickable && (
                  <p className="text-xs text-gray-500 mt-1">
                    Click para gestionar
                  </p>
                )}
              </div>
              <div className={`${iconBg} p-3 rounded-lg`}>
                <card.icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}