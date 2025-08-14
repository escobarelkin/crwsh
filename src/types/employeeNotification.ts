export interface EmployeeNotification {
  id: string
  employee_id: string
  workspace_id: string
  type: 'service_assigned'
  title: string
  message: string
  metadata: {
    appointment_id?: string
    customer_name?: string
    service_name?: string
    appointment_date?: string
    appointment_time?: string
    vehicle_plate?: string
    wash_point_name?: string
    [key: string]: any
  }
  read: boolean
  created_at: string
}

export interface EmployeeNotificationState {
  notifications: EmployeeNotification[]
  unreadCount: number
  loading: boolean
  error: string | null
}