import React, { useState, useEffect } from 'react'
import { Clock, Save } from 'lucide-react'
import { useBusinessConfiguration } from '../../hooks/useBusinessConfiguration'
import { WorkspaceBusinessHours, DAYS_OF_WEEK } from '../../types/business'

interface BusinessHoursEditorProps {
  businessHours: WorkspaceBusinessHours[]
  workspaceId: string
}

export function BusinessHoursEditor({ businessHours, workspaceId }: BusinessHoursEditorProps) {
  const { saveBusinessHours } = useBusinessConfiguration(workspaceId)
  const [hours, setHours] = useState<Record<number, WorkspaceBusinessHours>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    // Initialize hours state with existing data or default values
    const hoursMap: Record<number, WorkspaceBusinessHours> = {}
    
    DAYS_OF_WEEK.forEach(day => {
      const existingHour = businessHours.find(h => h.day_of_week === day.value)
      hoursMap[day.value] = existingHour || {
        workspace_id: workspaceId,
        day_of_week: day.value,
        is_open: false,
        morning_open_time: '08:00',
        morning_close_time: '12:00',
        afternoon_open_time: '14:00',
        afternoon_close_time: '18:00'
      }
    })
    
    setHours(hoursMap)
  }, [businessHours, workspaceId])

  const updateDayHours = (dayOfWeek: number, updates: Partial<WorkspaceBusinessHours>) => {
    setHours(prev => ({
      ...prev,
      [dayOfWeek]: {
        ...prev[dayOfWeek],
        ...updates
      }
    }))
  }

  const handleSaveAll = async () => {
    setSaving(true)
    
    try {
      // Save all days
      for (const dayHours of Object.values(hours)) {
        await saveBusinessHours(dayHours)
      }
    } catch (error) {
      console.error('Error saving business hours:', error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-purple-600" />
            <h2 className="text-lg font-semibold text-gray-900">Horarios de Atención</h2>
          </div>
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Guardando...' : 'Guardar Todo'}</span>
          </button>
        </div>

        <div className="space-y-4">
          {DAYS_OF_WEEK.map(day => {
            const dayHours = hours[day.value]
            if (!dayHours) return null

            return (
              <div key={day.value} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900">{day.label}</h3>
                  <label className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={dayHours.is_open}
                      onChange={(e) => updateDayHours(day.value, { is_open: e.target.checked })}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-600">Abierto</span>
                  </label>
                </div>

                {dayHours.is_open && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Morning Hours */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-gray-700">Jornada Mañana</h4>
                      <div className="flex space-x-2">
                        <div className="flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Apertura</label>
                          <input
                            type="time"
                            value={dayHours.morning_open_time || '08:00'}
                            onChange={(e) => updateDayHours(day.value, { morning_open_time: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Cierre</label>
                          <input
                            type="time"
                            value={dayHours.morning_close_time || '12:00'}
                            onChange={(e) => updateDayHours(day.value, { morning_close_time: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Afternoon Hours */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-gray-700">Jornada Tarde</h4>
                      <div className="flex space-x-2">
                        <div className="flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Apertura</label>
                          <input
                            type="time"
                            value={dayHours.afternoon_open_time || '14:00'}
                            onChange={(e) => updateDayHours(day.value, { afternoon_open_time: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="block text-xs text-gray-500 mb-1">Cierre</label>
                          <input
                            type="time"
                            value={dayHours.afternoon_close_time || '18:00'}
                            onChange={(e) => updateDayHours(day.value, { afternoon_close_time: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {!dayHours.is_open && (
                  <div className="text-center py-4">
                    <p className="text-gray-500 text-sm">Cerrado</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}