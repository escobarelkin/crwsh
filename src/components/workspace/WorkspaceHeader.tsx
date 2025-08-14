import React, { useState } from 'react'
import { LogOut, ChevronDown, Building2, Settings, User, Cog } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useWorkspaceSelector } from '../../hooks/useWorkspaceSelector'
import { useNotifications } from '../../hooks/useNotifications'
import { NotificationBell } from '../notifications/NotificationBell'
import { Workspace } from '../../types/database'

interface WorkspaceHeaderProps {
  workspace: Workspace
  onOpenBusinessConfig?: () => void
}

export function WorkspaceHeader({ workspace, onOpenBusinessConfig }: WorkspaceHeaderProps) {
  const { userProfile, signOut } = useAuth()
  const { availableWorkspaces, switchWorkspace } = useWorkspaceSelector(workspace.id)
  const { 
    notifications, 
    unreadCount, 
    markAsRead, 
    markAllAsRead
  } = useNotifications(userProfile?.id || null, workspace.id)
  const [showWorkspaceDropdown, setShowWorkspaceDropdown] = useState(false)
  const [switching, setSwitching] = useState(false)
  
  // Check if user is admin
  const isAdmin = userProfile?.role?.name === 'workspace_admin' || userProfile?.role?.name === 'super_admin'

  const handleWorkspaceSwitch = async (workspaceId: string) => {
    setSwitching(true)
    const success = await switchWorkspace(workspaceId)
    if (success) {
      window.location.reload() // Simple way to refresh the app with new workspace
    }
    setSwitching(false)
    setShowWorkspaceDropdown(false)
  }

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left side - Workspace info */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Building2 className="w-8 h-8 text-blue-600" />
              <div>
                <h1 className="text-lg font-semibold text-gray-900">
                  {userProfile?.full_name}
                </h1>
                <p className="text-sm text-gray-500">
                  {workspace.name}
                </p>
              </div>
            </div>

            {/* Workspace Selector */}
            {availableWorkspaces.length > 1 && userProfile?.role?.name === 'super_admin' && (
              <div className="relative">
                <button
                  onClick={() => setShowWorkspaceDropdown(!showWorkspaceDropdown)}
                  className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-colors"
                  disabled={switching}
                >
                  <span className="hidden sm:inline">Cambiar</span>
                  <ChevronDown className="w-4 h-4" />
                </button>

                {showWorkspaceDropdown && (
                  <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-md shadow-lg border border-gray-200 z-50">
                    <div className="py-1">
                      {availableWorkspaces.map((ws) => (
                        <button
                          key={ws.id}
                          onClick={() => handleWorkspaceSwitch(ws.id)}
                          disabled={ws.id === workspace.id || switching}
                          className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${
                            ws.id === workspace.id 
                              ? 'bg-blue-50 text-blue-600 font-medium' 
                              : 'text-gray-700'
                          } ${switching ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <div className="font-medium">{ws.name}</div>
                          {ws.description && (
                            <div className="text-xs text-gray-500 truncate">
                              {ws.description}
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right side - User info and actions */}
          <div className="flex items-center space-x-4">
            {/* User info */}
            <div className="hidden md:block text-right">
              <div className="text-sm font-medium text-gray-900">
                {userProfile?.full_name}
              </div>
              <div className="text-xs text-gray-500">
                {userProfile?.role?.name}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              {/* Notifications Bell - Only for admins */}
              {isAdmin && (
                <NotificationBell
                  notifications={notifications}
                  unreadCount={unreadCount}
                  onMarkAsRead={markAsRead}
                  onMarkAllAsRead={markAllAsRead}
                />
              )}

              {isAdmin && onOpenBusinessConfig && (
                <button 
                  onClick={onOpenBusinessConfig}
                  className="p-2 text-gray-400 hover:text-blue-600 transition-colors cursor-pointer"
                  title="Configuración del negocio"
                >
                  <Cog className="w-5 h-5" />
                </button>
              )}

              <button
                onClick={handleSignOut}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </div>
          </div>
        </div>
      </div>

    </header>
  )
}