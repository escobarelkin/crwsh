import React, { useState } from 'react'
import { X, User, UserPlus, Loader2 } from 'lucide-react'
import { useEmployees } from '../../hooks/useEmployees'
import { AppointmentWithDetails } from '../../types/employee'

interface AssignEmployeeModalProps {
  appointment: AppointmentWithDetails
  onAssign: (employeeId: string) => Promise<void>
  onClose: () => void
}

export function AssignEmployeeModal({ appointment, onAssign, onClose }: AssignEmployeeModalProps) {
  const { employees, loading } = useEmployees(appointment.workspace_id, appointment.appointment_date)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [assigning, setAssigning] = useState(false)

  const handleAssign = async () => {
    if (!selectedEmployeeId) return

    setAssigning(true)
    try {
      await onAssign(selectedEmployeeId)
    } finally {
      setAssigning(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            Asignar Empleado
          </h3>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-4" />
              <p className="text-gray-500">Cargando empleados...</p>
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-8">
              <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                No hay empleados disponibles para esta fecha
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Verifica que el workspace esté abierto el día de la cita
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Empleados disponibles para {appointment.appointment_date}:
              </p>
              
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {employees.map((employee) => (
                  <label
                    key={employee.id}
                    className={`
                      flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors
                      ${selectedEmployeeId === employee.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:bg-gray-50'
                      }
                    `}
                  >
                    <input
                      type="radio"
                      name="employee"
                      value={employee.id}
                      checked={selectedEmployeeId === employee.id}
                      onChange={(e) => setSelectedEmployeeId(e.target.value)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {employee.full_name}
                      </p>
                      <p className="text-sm text-gray-500">
                        {employee.role_name}
                      </p>
                      {employee.phone && (
                        <p className="text-sm text-gray-500">
                          {employee.phone}
                        </p>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            disabled={assigning}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleAssign}
            disabled={!selectedEmployeeId || assigning}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
          >
            {assigning ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Asignando...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Asignar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}