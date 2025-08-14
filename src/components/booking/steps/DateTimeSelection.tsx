import React, { useState } from 'react'
import { Calendar, Clock, ChevronLeft, ChevronRight, ArrowLeft, ArrowRight } from 'lucide-react'
import { useAvailableSlots } from '../../../hooks/useAvailableSlots'
import { WorkspaceBusinessHours, WorkspaceWashPoint } from '../../../types/business'

interface DateTimeSelectionProps {
  workspaceId: string
  serviceId: string
  businessHours: WorkspaceBusinessHours[]
  washPoints: WorkspaceWashPoint[]
  selectedDate: string
  selectedTime: string
  onDateTimeSelect: (date: string, time: string, washPointId: string) => void
  onNext: () => void
  onBack: () => void
}

export function DateTimeSelection({
  workspaceId,
  serviceId,
  businessHours,
  washPoints,
  selectedDate,
  selectedTime,
  onDateTimeSelect,
  onNext,
  onBack
}: DateTimeSelectionProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  

  const { availableSlots, loading } = useAvailableSlots(
    workspaceId,
    serviceId,
    selectedDate,
    businessHours,
    washPoints
  )

  // Generate calendar days
  const generateCalendarDays = () => {

    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())

    const days = []
    const today = new Date()
    today.setHours(0, 0, 0, 0)


    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate)
      date.setDate(startDate.getDate() + i)
      
      const isCurrentMonth = date.getMonth() === month
      const isPast = date < today
      const isToday = date.getTime() === today.getTime()
      const dateStr = date.toISOString().split('T')[0]
      const isSelected = selectedDate === dateStr
      
      // Check if this day is open
      const dayOfWeek = date.getDay()
      const dayHours = businessHours.find(h => h.day_of_week === dayOfWeek)
      const isOpen = dayHours?.is_open || false


      days.push({
        date,
        dateStr,
        day: date.getDate(),
        isCurrentMonth,
        isPast,
        isToday,
        isSelected,
        isOpen,
        isAvailable: isCurrentMonth && !isPast && isOpen
      })
    }

    return days
  }

  const calendarDays = generateCalendarDays()

  const handleDateSelect = (dateStr: string) => {

    onDateTimeSelect(dateStr, '', '')
  }

  const handleTimeSelect = (time: string, washPointId: string) => {
    onDateTimeSelect(selectedDate, time, washPointId)
  }

  const canProceed = selectedDate && selectedTime

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ]

  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
      <div className="p-6 border-b border-white/20">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Selecciona Fecha y Hora
        </h2>
        <p className="text-gray-600">
          Elige el día y horario que mejor te convenga
        </p>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Calendar */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Seleccionar Fecha
              </h3>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-sm font-medium min-w-[120px] text-center">
                  {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </span>
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-2">
              {dayNames.map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day, index) => (
                <button
                  key={index}
                  onClick={() => day.isAvailable && handleDateSelect(day.dateStr)}
                  disabled={!day.isAvailable}
                  className={`
                    p-2 text-sm rounded-lg transition-colors
                    ${!day.isCurrentMonth 
                      ? 'text-gray-300 cursor-default' 
                      : day.isPast 
                        ? 'text-gray-400 cursor-not-allowed'
                        : !day.isOpen
                          ? 'text-gray-400 cursor-not-allowed'
                          : day.isSelected
                            ? 'bg-blue-600 text-white'
                            : day.isToday
                              ? 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                              : 'text-gray-900 hover:bg-gray-100'
                    }
                  `}
                >
                  {day.day}
                </button>
              ))}
            </div>

            <div className="mt-4 text-xs text-gray-500">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-blue-600 rounded"></div>
                  <span>Seleccionado</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-blue-100 rounded"></div>
                  <span>Hoy</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-gray-200 rounded"></div>
                  <span>No disponible</span>
                </div>
              </div>
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Horarios Disponibles
            </h3>

            {!selectedDate ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Selecciona una fecha para ver los horarios disponibles</p>
              </div>
            ) : loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-500">Cargando horarios...</p>
              </div>
            ) : availableSlots.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-6 h-6 text-gray-500" />
                </div>
                <p className="text-gray-500">No hay horarios disponibles para esta fecha</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                {availableSlots.map((slot) => (
                  <button
                    key={`${slot.time}-${slot.washPointId}`}
                    onClick={() => handleTimeSelect(slot.time, slot.washPointId)}
                    className={`
                      p-3 rounded-xl border text-sm transition-all transform hover:scale-105 active:scale-95
                      ${selectedTime === slot.time
                        ? 'border-blue-500 bg-blue-50/80 text-blue-700 shadow-lg'
                        : 'border-white/40 bg-white/60 hover:border-blue-300 hover:bg-blue-50/80'
                      }
                    `}
                  >
                    <div className="font-medium">{slot.time}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      {slot.washPointName}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={onBack}
            className="flex items-center space-x-2 px-6 py-3 text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Anterior</span>
          </button>

          <button
            onClick={onNext}
            disabled={!canProceed}
            className="flex items-center space-x-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
          >
            <span>Siguiente</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}