import React from 'react'
import { Info, Megaphone, AlertTriangle } from 'lucide-react'
import { WorkspaceContent as WorkspaceContentType } from '../../types/workspace'

interface WorkspaceContentProps {
  content: WorkspaceContentType[]
}

export function WorkspaceContent({ content }: WorkspaceContentProps) {
  const getContentIcon = (type: string) => {
    switch (type) {
      case 'announcement':
        return Megaphone
      case 'alert':
        return AlertTriangle
      default:
        return Info
    }
  }

  const getContentStyles = (type: string) => {
    switch (type) {
      case 'announcement':
        return {
          container: 'bg-blue-50 border-blue-200',
          icon: 'text-blue-600 bg-blue-100',
          title: 'text-blue-900',
          content: 'text-blue-800'
        }
      case 'alert':
        return {
          container: 'bg-amber-50 border-amber-200',
          icon: 'text-amber-600 bg-amber-100',
          title: 'text-amber-900',
          content: 'text-amber-800'
        }
      default:
        return {
          container: 'bg-gray-50 border-gray-200',
          icon: 'text-gray-600 bg-gray-100',
          title: 'text-gray-900',
          content: 'text-gray-700'
        }
    }
  }

  if (content.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center">
          <Info className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Sin contenido</h3>
          <p className="text-gray-500">No hay contenido disponible para mostrar.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-900">Información del Workspace</h2>
      
      <div className="space-y-4">
        {content.map((item) => {
          const Icon = getContentIcon(item.type)
          const styles = getContentStyles(item.type)

          return (
            <div
              key={item.id}
              className={`${styles.container} rounded-xl border p-6 transition-all hover:shadow-sm`}
            >
              <div className="flex items-start space-x-4">
                <div className={`${styles.icon} p-2 rounded-lg flex-shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`${styles.title} font-semibold text-lg mb-2`}>
                    {item.title}
                  </h3>
                  <div className={`${styles.content} whitespace-pre-line`}>
                    {item.content}
                  </div>
                  <div className="mt-3 text-xs text-gray-500">
                    {new Date(item.created_at).toLocaleDateString('es-CO', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}