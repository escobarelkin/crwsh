export interface WorkspaceBusinessHours {
  id: string
  workspace_id: string
  day_of_week: number // 0=Sunday, 6=Saturday
  is_open: boolean
  morning_open_time?: string
  morning_close_time?: string
  afternoon_open_time?: string
  afternoon_close_time?: string
  created_at: string
  updated_at: string
}

export interface WorkspaceService {
  id: string
  workspace_id: string
  name: string
  price: number
  duration_minutes: number
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface WorkspaceWashPoint {
  id: string
  workspace_id: string
  name: string
  is_active: boolean
  description?: string
  created_at: string
  updated_at: string
  services?: WorkspaceService[]
}

export interface WashPointService {
  id: string
  wash_point_id: string
  service_id: string
  created_at: string
}

export interface BusinessConfiguration {
  businessHours: WorkspaceBusinessHours[]
  services: WorkspaceService[]
  washPoints: WorkspaceWashPoint[]
}

export const DAYS_OF_WEEK = [
  { value: 0, label: 'Domingo', short: 'Dom' },
  { value: 1, label: 'Lunes', short: 'Lun' },
  { value: 2, label: 'Martes', short: 'Mar' },
  { value: 3, label: 'Miércoles', short: 'Mié' },
  { value: 4, label: 'Jueves', short: 'Jue' },
  { value: 5, label: 'Viernes', short: 'Vie' },
  { value: 6, label: 'Sábado', short: 'Sáb' }
]