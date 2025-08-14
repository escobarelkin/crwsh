import React, { useState } from 'react'
import { Plus, Edit3, Trash2, Save, X, Droplets } from 'lucide-react'
import { useBusinessConfiguration } from '../../hooks/useBusinessConfiguration'
import { WorkspaceWashPoint, WorkspaceService } from '../../types/business'

interface WashPointsManagerProps {
  washPoints: WorkspaceWashPoint[]
  services: WorkspaceService[]
  workspaceId: string
  onDataChange: () => Promise<void>
}

export function WashPointsManager({ washPoints, services, workspaceId, onDataChange }: WashPointsManagerProps) {
  const { saveWashPoint, deleteWashPoint } = useBusinessConfiguration(workspaceId)
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    is_active: true,
    description: '',
    serviceIds: [] as string[]
  })
  const [saving, setSaving] = useState(false)

  const resetForm = () => {
    setFormData({
      name: '',
      is_active: true,
      description: '',
      serviceIds: []
    })
  }

  const handleAdd = () => {
    resetForm()
    setIsAdding(true)
    setEditingId(null)
  }

  const handleEdit = (washPoint: WorkspaceWashPoint) => {
    setFormData({
      name: washPoint.name,
      is_active: washPoint.is_active,
      description: washPoint.description || '',
      serviceIds: washPoint.services?.map(s => s.id) || []
    })
    setEditingId(washPoint.id)
    setIsAdding(false)
  }

  const handleSave = async () => {
    if (!formData.name.trim()) return

    setSaving(true)
    const washPointData = {
      name: formData.name,
      is_active: formData.is_active,
      description: formData.description,
      ...(editingId && { id: editingId })
    }

    const success = await saveWashPoint(washPointData, formData.serviceIds)
    if (success) {
      resetForm()
      setIsAdding(false)
      setEditingId(null)
      await onDataChange()
    }
    setSaving(false)
  }

  const handleCancel = () => {
    resetForm()
    setIsAdding(false)
    setEditingId(null)
  }

  const handleDelete = async (washPointId: string) => {
    if (confirm('¿Estás seguro de que quieres eliminar este punto de lavado?')) {
      const success = await deleteWashPoint(washPointId)
      if (success) {
        await onDataChange()
      }
    }
  }

  const handleServiceToggle = (serviceId: string) => {
    setFormData(prev => ({
      ...prev,
      serviceIds: prev.serviceIds.includes(serviceId)
        ? prev.serviceIds.filter(id => id !== serviceId)
        : [...prev.serviceIds, serviceId]
    }))
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Droplets className="w-5 h-5 text-cyan-600" />
            <h2 className="text-lg font-semibold text-gray-900">Puntos de Lavado</h2>
          </div>
          <button
            onClick={handleAdd}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Punto</span>
          </button>
        </div>

        {/* Add/Edit Form */}
        {(isAdding || editingId) && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h3 className="font-medium text-gray-900 mb-4">
              {isAdding ? 'Nuevo Punto de Lavado' : 'Editar Punto de Lavado'}
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Punto *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Ej: Punto de Lavado 1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado
                  </label>
                  <select
                    value={formData.is_active ? 'true' : 'false'}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.value === 'true' })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="true">Activo</option>
                    <option value="false">Inactivo</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  placeholder="Descripción opcional del punto de lavado"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Servicios que Atiende
                </label>
                {services.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">
                    No hay servicios configurados. Agrega servicios primero.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {services.map((service) => (
                      <label key={service.id} className="flex items-center space-x-2 p-2 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.serviceIds.includes(service.id)}
                          onChange={() => handleServiceToggle(service.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <span className="text-sm font-medium text-gray-900">{service.name}</span>
                          <span className="text-sm text-gray-500 ml-2">
                            ${service.price.toLocaleString()}
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="flex space-x-3 mt-4">
              <button
                onClick={handleSave}
                disabled={saving || !formData.name.trim()}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Guardando...' : 'Guardar'}</span>
              </button>
              <button
                onClick={handleCancel}
                disabled={saving}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Cancelar</span>
              </button>
            </div>
          </div>
        )}

        {/* Wash Points List */}
        {washPoints.length === 0 ? (
          <div className="text-center py-8">
            <Droplets className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No hay puntos de lavado configurados</p>
            <p className="text-gray-400 text-sm">Agrega tu primer punto de lavado para comenzar</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {washPoints.map((washPoint) => (
              <div key={washPoint.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 mb-1">{washPoint.name}</h3>
                    <div className="mb-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        washPoint.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {washPoint.is_active ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                    {washPoint.description && (
                      <p className="text-sm text-gray-600 mb-3">{washPoint.description}</p>
                    )}
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => handleEdit(washPoint)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(washPoint.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Servicios:</h4>
                  {washPoint.services && washPoint.services.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {washPoint.services.map((service) => (
                        <span
                          key={service.id}
                          className="inline-flex items-center px-2 py-1 rounded-md text-xs bg-blue-100 text-blue-800"
                        >
                          {service.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 italic">Sin servicios asignados</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}