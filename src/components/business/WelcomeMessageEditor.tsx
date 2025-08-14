import React, { useState } from 'react'
import { Edit3, Save, X, MessageSquare } from 'lucide-react'
import { Workspace } from '../../types/database'

interface WelcomeMessageEditorProps {
  workspace: Workspace
  onSave: (message: string) => Promise<boolean>
}

export function WelcomeMessageEditor({ workspace, onSave }: WelcomeMessageEditorProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [message, setMessage] = useState(workspace.welcome_message || 'Bienvenido a nuestro workspace')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!message.trim()) {
      setError('El mensaje no puede estar vacío')
      return
    }

    setSaving(true)
    setError('')
    
    try {
      const success = await onSave(message.trim())
      
      if (success) {
        setIsEditing(false)
        setError('')
        // Force re-render by updating local state
        // The parent component should handle the actual workspace update
      } else {
        setError('Error al guardar el mensaje')
      }
    } catch (err) {
      setError('Error inesperado al guardar')
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setMessage(workspace.welcome_message || 'Bienvenido a nuestro workspace')
    setIsEditing(false)
    setError('')
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-semibold text-gray-900">Mensaje de Bienvenida</h2>
          </div>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center space-x-1 px-3 py-2 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>Editar</span>
            </button>
          )}
        </div>

        {isEditing ? (
          <div className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mensaje de Bienvenida
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                placeholder="Escribe un mensaje de bienvenida para tu workspace..."
              />
            </div>
            <div className="flex space-x-3">
              <button
                onClick={handleSave}
                disabled={saving}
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
        ) : (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-blue-900 font-medium text-lg mb-1">
              {workspace.name}
            </p>
            <p className="text-blue-800">
              {message}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}