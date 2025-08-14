import React, { useState } from 'react'
import { Activity, Plus, Car, DollarSign, Clock, User } from 'lucide-react'
import { WorkspaceActivity } from '../../types/workspace'

interface WorkspaceActivitiesProps {
  activities: WorkspaceActivity[]
  onAddActivity: (action: string, description: string, metadata?: Record<string, any>) => void
}

export function WorkspaceActivities({ activities, onAddActivity }: WorkspaceActivitiesProps) {
  const [showAddForm, setShowAddForm] = useState(false)
  const [newActivity, setNewActivity] = useState({
    action: 'car_washed',
    description: ''
  })

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'car_washed':
        return Car
      case 'payment_received':
        return DollarSign
      case 'employee_checkin':
        return User
      default:
        return Activity
    }
  }

  const getActivityColor = (action: string) => {
    switch (action) {
      case 'car_washed':
        return 'text-blue-600 bg-blue-100'
      case 'payment_received':
        return 'text-green-600 bg-green-100'
      case 'employee_checkin':
        return 'text-purple-600 bg-purple-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60))

    if (diffInMinutes < 1) return 'Ahora'
    if (diffInMinutes < 60) return `${diffInMinutes}m`
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h`
    return `${Math.floor(diffInMinutes / 1440)}d`
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (newActivity.description.trim()) {
      onAddActivity(newActivity.action, newActivity.description.trim())
      setNewActivity({ action: 'car_washed', description: '' })
      setShowAddForm(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-900">Actividades Recientes</h2>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center space-x-2 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Agregar</span>
          </button>
        </div>
      </div>

      {/* Add Activity Form */}
      {showAddForm && (
        <div className="p-6 border-b border-gray-200 bg-gray-50">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Actividad
              </label>
              <select
                value={newActivity.action}
                onChange={(e) => setNewActivity({ ...newActivity, action: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="car_washed">Auto Lavado</option>
                <option value="payment_received">Pago Recibido</option>
                <option value="employee_checkin">Check-in Empleado</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descripción
              </label>
              <input
                type="text"
                value={newActivity.description}
                onChange={(e) => setNewActivity({ ...newActivity, description: e.target.value })}
                placeholder="Describe la actividad..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Agregar
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Activities List */}
      <div className="p-6">
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No hay actividades recientes</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => {
              const Icon = getActivityIcon(activity.action)
              const colorClass = getActivityColor(activity.action)

              return (
                <div key={activity.id} className="flex items-start space-x-3">
                  <div className={`${colorClass} p-2 rounded-lg flex-shrink-0`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.description}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <p className="text-xs text-gray-500">
                        {activity.user?.full_name || 'Usuario desconocido'}
                      </p>
                      <span className="text-xs text-gray-400">•</span>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {formatTimeAgo(activity.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}