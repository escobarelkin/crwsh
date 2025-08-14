export type AppointmentStatus = 
  | 'request_received'  // Solicitud recibida
  | 'confirmed'         // Cita confirmada
  | 'assigned'          // Servicio asignado
  | 'in_progress'       // Servicio en proceso
  | 'completed'         // Servicio completado
  | 'paid'              // Servicio pagado
  | 'cancelled'         // Servicio cancelado

export interface Appointment {
  id: string
  workspace_id: string
  service_id: string
  wash_point_id: string
  appointment_date: string // YYYY-MM-DD format
  appointment_time: string // HH:MM format
  duration_minutes: number
  customer_name: string
  customer_phone: string
  customer_email?: string
  vehicle_plate: string
  comments?: string
  status: AppointmentStatus
  total_price: number
  created_at: string
  updated_at: string
  assigned_employee_id?: string
  // Joined data
  service?: {
    id: string
    name: string
    price: number
    duration_minutes: number
  }
  wash_point?: {
    id: string
    name: string
  }
  workspace?: {
    id: string
    name: string
    address?: string
    phone?: string
  }
  assigned_employee?: {
    id: string
    full_name: string
    email: string
    phone?: string
  }
}

export interface BookingFormData {
  // Step 1: Service Selection
  serviceId: string
  
  // Step 2: Date & Time Selection
  appointmentDate: string
  appointmentTime: string
  washPointId: string
  
  // Step 3: Customer Information
  customerName: string
  customerPhone: string
  customerEmail: string
  vehiclePlate: string
  comments: string
}

export interface TimeSlot {
  time: string // HH:MM format
  available: boolean
  washPointId: string
  washPointName: string
}

export interface AvailableSlot {
  date: string
  slots: TimeSlot[]
}

export interface BookingStep {
  step: number
  title: string
  completed: boolean
}

export const BOOKING_STEPS: BookingStep[] = [
  { step: 1, title: 'Seleccionar Servicio', completed: false },
  { step: 2, title: 'Fecha y Hora', completed: false },
  { step: 3, title: 'Datos del Cliente', completed: false },
  { step: 4, title: 'Confirmación', completed: false }
]