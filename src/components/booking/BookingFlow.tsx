import React from 'react'
import { useParams } from 'react-router-dom'
import { usePublicWorkspace } from '../../hooks/usePublicWorkspace'
import { useBookingFlow } from '../../hooks/useBookingFlow'
import { ServiceSelection } from './steps/ServiceSelection'
import { DateTimeSelection } from './steps/DateTimeSelection'
import { CustomerInfo } from './steps/CustomerInfo'
import { Confirmation } from './steps/Confirmation'
import { BookingHeader } from './components/BookingHeader'
import { StepIndicator } from './components/StepIndicator'
import { Loader2, AlertCircle } from 'lucide-react'

export function BookingFlow() {
  const { workspaceId } = useParams<{ workspaceId: string }>()
  const { data, loading, error } = usePublicWorkspace(workspaceId || null)
  const bookingFlow = useBookingFlow()

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Loader2 className="w-8 h-8 text-white animate-spin" />
          </div>
          <p className="text-blue-600">Cargando información...</p>
        </div>
      </div>
    )
  }

  if (error || !data.workspace) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md w-full">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center mx-auto mb-6 shadow-lg">
              <AlertCircle className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              Workspace No Disponible
            </h2>
            <p className="text-gray-600 mb-8">
              {error || 'El workspace solicitado no existe o no está activo.'}
            </p>
          </div>
        </div>
      </div>
    )
  }

  const renderStep = () => {
    switch (bookingFlow.currentStep) {
      case 1:
        return (
          <ServiceSelection
            services={data.services}
            selectedServiceId={bookingFlow.formData.serviceId}
            onServiceSelect={(serviceId) => {
              bookingFlow.updateFormData({ serviceId })
              bookingFlow.nextStep()
            }}
          />
        )
      case 2:
        return (
          <DateTimeSelection
            workspaceId={data.workspace.id}
            serviceId={bookingFlow.formData.serviceId}
            businessHours={data.businessHours}
            washPoints={data.washPoints}
            selectedDate={bookingFlow.formData.appointmentDate}
            selectedTime={bookingFlow.formData.appointmentTime}
            onDateTimeSelect={(date, time, washPointId) => {
              bookingFlow.updateFormData({
                appointmentDate: date,
                appointmentTime: time,
                washPointId
              })
            }}
            onNext={bookingFlow.nextStep}
            onBack={bookingFlow.prevStep}
          />
        )
      case 3:
        return (
          <CustomerInfo
            formData={bookingFlow.formData}
            onUpdateData={bookingFlow.updateFormData}
            onNext={bookingFlow.nextStep}
            onBack={bookingFlow.prevStep}
            isValid={bookingFlow.validateStep(3)}
          />
        )
      case 4:
        return (
          <Confirmation
            workspace={data.workspace}
            services={data.services}
            washPoints={data.washPoints}
            formData={bookingFlow.formData}
            onConfirm={() => bookingFlow.submitBooking(data.workspace!.id)}
            onBack={bookingFlow.prevStep}
            onReset={bookingFlow.resetFlow}
            loading={bookingFlow.loading}
            error={bookingFlow.error}
          />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 overflow-x-hidden">
      <BookingHeader workspace={data.workspace} />
      
      <main className="px-4 py-6 w-full max-w-md mx-auto lg:max-w-4xl">
        <StepIndicator 
          currentStep={bookingFlow.currentStep}
          canProceedToStep={bookingFlow.canProceedToStep}
          onStepClick={bookingFlow.goToStep}
        />
        
        <div className="mt-6 w-full">
          {renderStep()}
        </div>
      </main>
    </div>
  )
}