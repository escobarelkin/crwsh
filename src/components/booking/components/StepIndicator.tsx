import React from 'react'
import { Check } from 'lucide-react'
import { BOOKING_STEPS } from '../../../types/appointment'

interface StepIndicatorProps {
  currentStep: number
  canProceedToStep: (step: number) => boolean
  onStepClick: (step: number) => void
}

export function StepIndicator({ currentStep, canProceedToStep, onStepClick }: StepIndicatorProps) {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/20 p-4 sm:p-6 w-full">
      <nav aria-label="Progress">
        <ol className="flex items-center justify-between w-full overflow-x-auto">
          {BOOKING_STEPS.map((step, index) => {
            const isCompleted = currentStep > step.step
            const isCurrent = currentStep === step.step
            const canAccess = canProceedToStep(step.step)
            
            return (
              <li key={step.step} className="flex-1 min-w-0">
                <div className="flex items-center">
                  <button
                    onClick={() => canAccess && onStepClick(step.step)}
                    disabled={!canAccess}
                    className={`
                      flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full border-2 transition-colors flex-shrink-0
                      ${isCompleted 
                        ? 'bg-gradient-to-r from-blue-600 to-blue-700 border-blue-600 text-white shadow-lg' 
                        : isCurrent 
                          ? 'border-blue-600 text-blue-600 bg-white shadow-md' 
                          : canAccess
                            ? 'border-gray-300 text-gray-500 hover:border-blue-600 hover:text-blue-600 hover:shadow-md'
                            : 'border-gray-200 text-gray-300 cursor-not-allowed'
                      }
                    `}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <span className="text-xs sm:text-sm font-medium">{step.step}</span>
                    )}
                  </button>
                  
                  <div className="ml-2 sm:ml-3 min-w-0 flex-1 hidden sm:block">
                    <p className={`
                      text-xs sm:text-sm font-medium
                      ${isCurrent ? 'text-blue-600' : isCompleted ? 'text-gray-900' : 'text-gray-500'}
                    `}>
                      {step.title}
                    </p>
                  </div>
                  
                  {index < BOOKING_STEPS.length - 1 && (
                    <div className={`
                      hidden md:block w-8 lg:w-16 h-0.5 ml-2 sm:ml-4 flex-shrink-0
                      ${isCompleted ? 'bg-gradient-to-r from-blue-600 to-blue-700' : 'bg-gray-200'}
                    `} />
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      </nav>
    </div>
  )
}