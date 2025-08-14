import React, { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { useWorkspaceData } from '../../hooks/useWorkspaceData'
import { WorkspaceHeader } from '../workspace/WorkspaceHeader'
import { 
  Car, 
  Settings, 
  Users, 
  BarChart3, 
  Copy, 
  Check, 
  ExternalLink,
  Loader2, 
  AlertCircle 
} from 'lucide-react'

interface AdminDashboardProps {
  onOpenBusinessConfig: () => void
  onOpenAppointments: () => void
  onOpenEmployees: () => void
}

export function AdminDashboard({ onOpenBusinessConfig, onOpenAppointments, onOpenEmployees }: AdminDashboardProps) {
  const { userProfile } = useAuth()
  const { data, loading, error } = useWorkspaceData(userProfile?.workspace_id || null)
  const [linkCopied, setLinkCopied] = useState(false)

  // Check if workspace is loaded
  if (!userProfile?.workspace) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-blue-600">Cargando workspace...</p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-blue-600">Cargando dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-800 mb-2">Error</h2>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  const bookingUrl = `${window.location.origin}/book/${userProfile.workspace.id}`

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(bookingUrl)
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
    } catch (err) {
      console.error('Error copying to clipboard:', err)
      // Fallback for older browsers
      const textArea = document.createElement('textarea')
      textArea.value = bookingUrl
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
    }
  }

  const handleOpenLink = () => {
    window.open(bookingUrl, '_blank')
  }

  // Get current hour for greeting
  const currentHour = new Date().getHours()
  const getGreeting = () => {
    if (currentHour < 12) return 'Buenos días'
    if (currentHour < 18) return 'Buenas tardes'
    return 'Buenas noches'
  }

  const menuItems = [
    {
      title: 'Administración de servicios',
      description: 'Gestiona citas y seguimiento',
      icon: Car,
      gradient: 'from-blue-500 to-blue-600',
      bgGradient: 'from-blue-50 to-blue-100',
      onClick: onOpenAppointments
    },
    {
      title: 'Configurar mi negocio',
      description: 'Horarios, servicios y puntos',
      icon: Settings,
      gradient: 'from-indigo-500 to-indigo-600',
      bgGradient: 'from-indigo-50 to-indigo-100',
      onClick: onOpenBusinessConfig
    },
    {
      title: 'Gestión de Empleados',
      description: 'Administra tu equipo',
      icon: Users,
      gradient: 'from-purple-500 to-purple-600',
      bgGradient: 'from-purple-50 to-purple-100',
      onClick: onOpenEmployees
    },
    {
      title: 'Indicadores de negocio',
      description: 'Métricas y estadísticas',
      icon: BarChart3,
      gradient: 'from-cyan-500 to-cyan-600',
      bgGradient: 'from-cyan-50 to-cyan-100',
      onClick: () => {} // No action for now
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <WorkspaceHeader 
        workspace={userProfile.workspace} 
        onOpenBusinessConfig={onOpenBusinessConfig}
      />
      
      <main className="px-4 sm:px-6 lg:px-8 py-6 max-w-md mx-auto lg:max-w-4xl">
        {/* Greeting Section */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2 mt-4">
            {getGreeting()}, {userProfile.full_name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-gray-600">
            Gestiona tu negocio desde aquí
          </p>
        </div>

        {/* Main Menu Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={item.onClick}
              className={`
                relative p-6 rounded-2xl bg-gradient-to-br ${item.bgGradient}
                border border-white/50 shadow-lg hover:shadow-xl
                transform hover:scale-105 active:scale-95
                transition-all duration-200 ease-out
                group overflow-hidden
              `}
            >
              {/* Background decoration */}
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
              
              {/* Icon */}
              <div className={`
                w-12 h-12 rounded-xl bg-gradient-to-r ${item.gradient}
                flex items-center justify-center mb-4
                group-hover:scale-110 transition-transform duration-200
              `}>
                <item.icon className="w-6 h-6 text-white" />
              </div>
              
              {/* Content */}
              <div className="text-left">
                <h3 className="font-semibold text-gray-900 text-sm mb-1 leading-tight">
                  {item.title}
                </h3>
                <p className="text-xs text-gray-600 leading-tight">
                  {item.description}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Copy Link Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/50 shadow-lg">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 flex items-center justify-center">
              <ExternalLink className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Link de Agenda</h3>
              <p className="text-sm text-gray-600">Comparte con tus clientes</p>
            </div>
          </div>

          {/* URL Display */}
          <div className="bg-gray-50 rounded-xl p-3 mb-4 border">
            <code className="text-xs text-gray-700 break-all">
              {bookingUrl}
            </code>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button
              onClick={handleCopyLink}
              className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-medium rounded-xl transition-all duration-200 transform hover:scale-105 active:scale-95"
            >
              {linkCopied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span className="text-sm">¡Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span className="text-sm">Copiar Link</span>
                </>
              )}
            </button>

            <button
              onClick={handleOpenLink}
              className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>

          {/* Info Note */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-blue-800 text-xs">
              <strong>Nota:</strong> Este enlace permite a los clientes agendar citas según tu configuración.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}