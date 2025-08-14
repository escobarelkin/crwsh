export interface UserRole {
  id: string
  name: string
  description?: string
  created_at?: string
}

export interface Workspace {
  id: string
  name: string
  description?: string
  address?: string
  phone?: string
  email?: string
  logo_url?: string
  is_active?: boolean
  welcome_message?: string
  created_at?: string
  updated_at?: string
}

export interface User {
  id: string
  email: string
  full_name: string
  phone?: string
  role_id: string
  workspace_id?: string
  is_active?: boolean
  created_at?: string
  updated_at?: string
  last_login?: string
  role?: UserRole
  workspace?: Workspace
}