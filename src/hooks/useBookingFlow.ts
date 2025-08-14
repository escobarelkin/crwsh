import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { BookingFormData, Appointment } from '../types/appointment'

const initialFormData: BookingFormData = {
  serviceId: '',
  appointmentDate: '',
  appointmentTime: '',
  washPointId: '',
  customerName: '',
  customerPhone: '',
  customerEmail: '',
  vehiclePlate: '',
  comments: ''
}

export function useBookingFlow() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<BookingFormData>(initialFormData)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateFormData = (updates: Partial<BookingFormData>) => {
    setFormData(prev => ({ ...prev, ...updates }))
  }

  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1)
    }
  }

  const goToStep = (step: number) => {
    if (step >= 1 && step <= 4) {
      setCurrentStep(step)
    }
  }

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!formData.serviceId
      case 2:
        return !!(formData.appointmentDate && formData.appointmentTime && formData.washPointId)
      case 3:
        return !!(
          formData.customerName.trim() &&
          formData.customerPhone.trim() &&
          formData.vehiclePlate.trim()
        )
      case 4:
        return true
      default:
        return false
    }
  }

  const canProceedToStep = (step: number): boolean => {
    for (let i = 1; i < step; i++) {
      if (!validateStep(i)) return false
    }
    return true
  }

  const submitBooking = async (workspaceId: string): Promise<Appointment | null> => {
    try {
      setLoading(true)
      setError(null)

      // Get service details for price and duration
      const { data: service, error: serviceError } = await supabase
        .from('workspace_services')
        .select('price, duration_minutes')
        .eq('id', formData.serviceId)
        .single()

      if (serviceError) throw serviceError

      // Create appointment
      const appointmentData = {
        workspace_id: workspaceId,
        service_id: formData.serviceId,
        wash_point_id: formData.washPointId,
        appointment_date: formData.appointmentDate,
        appointment_time: formData.appointmentTime,
        duration_minutes: service.duration_minutes,
        customer_name: formData.customerName.trim(),
        customer_phone: formData.customerPhone.trim(),
        customer_email: formData.customerEmail.trim() || null,
        vehicle_plate: formData.vehiclePlate.trim().toUpperCase(),
        comments: formData.comments.trim() || null,
        total_price: service.price,
        status: 'request_received' as const
      }

      const { data: appointment, error: appointmentError } = await supabase
        .from('appointments')
        .insert(appointmentData)
        .select(`
          *,
          service:workspace_services(id, name, price, duration_minutes),
          wash_point:workspace_wash_points(id, name),
          workspace:workspaces(id, name)
        `)
        .single()

      if (appointmentError) throw appointmentError

      return appointment
    } catch (err) {
      console.error('Error creating appointment:', err)
      setError(err instanceof Error ? err.message : 'Error creando la cita')
      return null
    } finally {
      setLoading(false)
    }
  }

  const resetFlow = () => {
    setCurrentStep(1)
    setFormData(initialFormData)
    setError(null)
  }

  return {
    currentStep,
    formData,
    loading,
    error,
    updateFormData,
    nextStep,
    prevStep,
    goToStep,
    validateStep,
    canProceedToStep,
    submitBooking,
    resetFlow
  }
}