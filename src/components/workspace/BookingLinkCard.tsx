import React, { useState } from 'react'
import { Link, Copy, Check, Calendar, ExternalLink } from 'lucide-react'
import { Workspace } from '../../types/database'

interface BookingLinkCardProps {
  workspace: Workspace
}

export function BookingLinkCard({ workspace }: BookingLinkCardProps) {
  const [copied, setCopied] = useState(false)
  
  const bookingUrl = `${window.location.origin}/book/${workspace.id}`

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(bookingUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Error copying to clipboard:', err)
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = bookingUrl
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleOpenLink = () => {
    window.open(bookingUrl, '_blank')
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Calendar className="w-5 h-5 text-blue-600" />
          <h2 className="text-lg font-semibold text-gray-900">Link de Agenda</h2>
        </div>

        <p className="text-gray-600 text-sm mb-4">
          Comparte este enlace con tus clientes para que puedan agendar citas online
        </p>

        {/* URL Display */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 mb-4">
          <div className="flex items-center space-x-2">
            <Link className="w-4 h-4 text-gray-500 flex-shrink-0" />
            <code className="text-sm text-gray-700 flex-1 break-all">
              {bookingUrl}
            </code>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleCopyLink}
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex-1"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copiar Link</span>
              </>
            )}
          </button>

          <button
            onClick={handleOpenLink}
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors flex-1"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Abrir Link</span>
          </button>
        </div>

        {/* Info Note */}
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-800 text-xs">
            <strong>Nota:</strong> Este enlace permite a los clientes agendar citas según los servicios, 
            horarios y puntos de lavado que hayas configurado.
          </p>
        </div>
      </div>
    </div>
  )
}