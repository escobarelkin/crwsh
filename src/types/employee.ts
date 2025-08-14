export interface Employee {
  id: string
  full_name: string
  email: string
  phone?: string
  role_name: string
  is_active: boolean
  workspace_id: string
}

export interface AppointmentWithDetails extends Appointment {
  workspace_name: string
  workspace_address?: string
  workspace_phone?: string
  service_name: string
  service_price: number
  service_duration: number
  wash_point_name: string
  assigned_employee_name?: string
  assigned_employee_phone?: string
}

export const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  request_received: 'Solicitud Recibida',
  confirmed: 'Cita Confirmada',
  assigned: 'Servicio Asignado',
  in_progress: 'En Proceso',
  completed: 'Completado',
  paid: 'Pagado',
  cancelled: 'Cancelado'
}

export const APPOINTMENT_STATUS_COLORS: Record<AppointmentStatus, { bg: string; text: string; border: string }> = {
  request_received: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  confirmed: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
  assigned: { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  in_progress: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  completed: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  paid: { bg: 'bg-teal-50', text: 'text-teal-700', border: 'border-teal-200' },
  cancelled: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' }
}

export const STATUS_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  request_received: ['confirmed', 'cancelled'],
  confirmed: ['assigned', 'in_progress', 'cancelled'],
  assigned: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
  completed: ['paid'],
  paid: [], // No transitions from paid
  cancelled: [] // No transitions from cancelled
}