import React from 'react'
import { LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

export function Dashboard() {
  const { userProfile, signOut } = useAuth()

  const handleSignOut = async () => {
    await signOut()
  }

  if (!userProfile) {
    return <div>Cargando perfil...</div>
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1>Dashboard Temporal</h1>
        <button 
          onClick={handleSignOut}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 16px',
            backgroundColor: '#dc2626',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer'
          }}
        >
          <LogOut size={16} />
          Cerrar Sesión
        </button>
      </div>

      <div style={{ backgroundColor: '#f5f5f5', padding: '20px', borderRadius: '8px' }}>
        <h2>Información del Usuario</h2>
        
        <div style={{ marginBottom: '15px' }}>
          <strong>Nombre:</strong> {userProfile.full_name}
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <strong>Email:</strong> {userProfile.email}
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <strong>Rol:</strong> {userProfile.role?.name || 'Sin rol asignado'}
        </div>
        
        <div style={{ marginBottom: '15px' }}>
          <strong>Workspace:</strong> {userProfile.workspace?.name || 'Sin workspace asignado'}
        </div>

        {userProfile.workspace && (
          <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#e5e5e5', borderRadius: '6px' }}>
            <h3>Detalles del Workspace</h3>
            <p><strong>Descripción:</strong> {userProfile.workspace.description || 'Sin descripción'}</p>
            <p><strong>Dirección:</strong> {userProfile.workspace.address || 'Sin dirección'}</p>
            <p><strong>Teléfono:</strong> {userProfile.workspace.phone || 'Sin teléfono'}</p>
            <p><strong>Email:</strong> {userProfile.workspace.email || 'Sin email'}</p>
          </div>
        )}
      </div>
    </div>
  )
}