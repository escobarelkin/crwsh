export interface Notification {
  id: string
  workspace_id: string
  user_id: string
  type: 'new_appointment' | 'service_completed'
  title: string
  message: string
  metadata: {
    appointment_id?: string
    customer_name?: string
    service_name?: string
    appointment_date?: string
    appointment_time?: string
    vehicle_plate?: string
    [key: string]: any
  }
  read: boolean
  created_at: string
}

export interface NotificationState {
  notifications: Notification[]
  unreadCount: number
  loading: boolean
  error: string | null
}