import React from 'react'
import { Building2, Calendar } from 'lucide-react'
import { Workspace } from '../../../types/database'

interface BookingHeaderProps {
  workspace: Workspace
}

export function BookingHeader({ workspace }: BookingHeaderProps) {
  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-white/20">
      <div className="px-4 py-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center shadow-lg">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">
                  {workspace.name}
                </h1>
                <p className="text-sm text-gray-500">Sistema de Reservas</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center shadow-lg">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-medium">Agendar Cita</span>
          </div>
        </div>
      </div>
      
      {/* Welcome message */}
      {workspace.welcome_message && (
        <div className="bg-blue-50/80 backdrop-blur-sm border-b border-blue-100/50">
          <div className="px-4 py-3">
            <p className="text-blue-800 text-center">
              {workspace.welcome_message}
            </p>
          </div>
        </div>
      )}
    </header>
  )
}