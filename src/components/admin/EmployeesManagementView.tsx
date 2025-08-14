import React, { useState } from 'react'
import { ArrowLeft, Users, Plus, Trash2, UserX, Search, Filter, Loader2, AlertCircle } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useEmployees } from '../../hooks/useEmployees'
import { useEmployeeStats } from '../../hooks/useEmployeeStats'
import { supabase } from '../../lib/supabase'
import { AddEmployeeModal } from './AddEmployeeModal'
import { Employee } from '../../types/employee'

interface EmployeesManagementViewProps {
  onBack: () => void
}

export function EmployeesManagementView({ onBack }: EmployeesManagementViewProps) {
  const { userProfile } = useAuth()
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)
  const [removingEmployeeId, setRemovingEmployeeId] = useState<string | null>(null)
  
  const { employees, loading, error, refetch } = useEmployees(
    userProfile?.workspace_id || null
  )

  const filteredEmployees = employees.filter(employee =>
    employee.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleRemoveEmployee = async (employee: Employee) => {
    if (!confirm(`¿Estás seguro de que quieres remover a ${employee.full_name} del workspace?`)) {
      return
    }

    setRemovingEmployeeId(employee.id)
    
    try {
      // Remove employee from workspace (set workspace_id to null)
      const { error } = await supabase
        .from('users')
        .update({ 
          workspace_id: null,
          updated_at: new Date().toISOString()
        })
        .eq('id', employee.id)

      if (error) throw error

      // Refresh the employees list
      await refetch()
    } catch (err) {
      console.error('Error removing employee:', err)
      alert('Error al remover empleado. Inténtalo de nuevo.')
    } finally {
      setRemovingEmployeeId(null)
    }
  }

  const handleAddEmployee = async () => {
    // Force a complete refresh of the employees list
    await refetch()
    setShowAddModal(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-blue-600">Cargando empleados...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Error</h2>
          <p className="text-red-600 mb-6">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        {/* Mobile Header */}
        <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20">
          <div className="px-4 py-4">
            <div className="flex items-center space-x-3">
              <button
                onClick={onBack}
                className="p-2 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold text-gray-900">
                    Gestión de Empleados
                  </h1>
                  <p className="text-sm text-gray-600">
                    Administra tu equipo de trabajo
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <main className="px-4 py-6 max-w-md mx-auto lg:max-w-4xl">
          {/* Stats Card */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg mb-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-purple-600 mb-1">
                  Empleados Activos
                </p>
                <p className="text-3xl font-bold text-purple-700">
                  {employees.length}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center shadow-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 mb-6">
            <div className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Buscar empleados..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-50"
                  />
                </div>

                {/* Add Employee Button */}
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200"
                >
                  <Plus className="w-4 h-4" />
                  <span>Agregar Empleado</span>
                </button>
              </div>
            </div>
          </div>

          {/* Employees List */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20">
            <div className="p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Lista de Empleados ({filteredEmployees.length})
              </h2>

              {filteredEmployees.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
                    <Users className="w-8 h-8 text-gray-500" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {searchTerm ? 'No se encontraron empleados' : 'No hay empleados'}
                  </h3>
                  <p className="text-gray-500 mb-6">
                    {searchTerm 
                      ? 'Intenta con otros términos de búsqueda'
                      : 'Agrega tu primer empleado para comenzar'
                    }
                  </p>
                  {!searchTerm && (
                    <button
                      onClick={() => setShowAddModal(true)}
                      className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95 transition-all duration-200 mx-auto"
                    >
                      <Plus className="w-5 h-5" />
                      <span>Agregar Primer Empleado</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredEmployees.map((employee) => (
                    <EmployeeCard
                      key={employee.id}
                      employee={employee}
                      onRemove={handleRemoveEmployee}
                      isRemoving={removingEmployeeId === employee.id}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Add Employee Modal */}
      {showAddModal && (
        <AddEmployeeModal
          workspaceId={userProfile?.workspace_id!}
          onClose={() => setShowAddModal(false)}
          onSuccess={handleAddEmployee}
        />
      )}
    </>
  )
}

interface EmployeeCardProps {
  employee: Employee
  onRemove: (employee: Employee) => void
  isRemoving: boolean
}

function EmployeeCard({ employee, onRemove, isRemoving }: EmployeeCardProps) {
  const [isActive, setIsActive] = useState(true)
  const today = new Date().toISOString().split('T')[0]
  
  const { stats, loading: statsLoading } = useEmployeeStats(
    employee.id,
    today,
    isActive,
    setIsActive
  )

  return (
    <div className="bg-white/60 backdrop-blur-sm border border-white/40 rounded-2xl p-4 hover:shadow-lg transition-all duration-200 hover:bg-white/80">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{employee.full_name}</h3>
            <p className="text-sm text-gray-500">{employee.email}</p>
          </div>
        </div>
        
        <button
          onClick={() => onRemove(employee)}
          disabled={isRemoving}
          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Remover del workspace"
        >
          {isRemoving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <UserX className="w-4 h-4" />
          )}
        </button>
      </div>

      {employee.phone && (
        <p className="text-sm text-gray-600 mb-3">{employee.phone}</p>
      )}

      {/* Employee Stats */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <div className="bg-blue-50 rounded-xl p-3">
          <p className="text-xs text-blue-600 font-medium">Servicios Hoy</p>
          <p className="text-lg font-bold text-blue-700">
            {statsLoading ? '-' : stats.servicesTaken}
          </p>
        </div>
        <div className="bg-green-50 rounded-xl p-3">
          <p className="text-xs text-green-600 font-medium">Completados</p>
          <p className="text-lg font-bold text-green-700">
            {statsLoading ? '-' : stats.servicesCompleted}
          </p>
        </div>
      </div>

      {/* Status */}
      <div className="flex items-center justify-between">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          employee.is_active 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {employee.is_active ? 'Activo' : 'Inactivo'}
        </span>
        
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
          isActive 
            ? 'bg-emerald-100 text-emerald-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          {isActive ? 'Disponible Hoy' : 'No Disponible'}
        </span>
      </div>
    </div>
  )
}