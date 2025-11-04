"use client"

import { useState, cloneElement, isValidElement } from "react"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface MultiStepFormProps {
  steps: {
    id: string
    title: string
    component: React.ReactElement
  }[]
  onSubmit: (data: any) => Promise<void>
  onSaveProgress?: (step: number, data: any) => Promise<void>
  isLoading?: boolean
}

export function MultiStepForm({
  steps,
  onSubmit,
  onSaveProgress,
  isLoading = false,
}: MultiStepFormProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<Record<string, any>>({})

  const progress = ((currentStep + 1) / steps.length) * 100

  const handleNext = async () => {
    if (onSaveProgress && currentStep < steps.length - 1) {
      await onSaveProgress(currentStep, formData)
    }
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    await onSubmit(formData)
  }

  const updateFormData = (stepData: any) => {
    setFormData((prev) => ({ ...prev, ...stepData }))
  }

  const currentStepComponent = isValidElement(steps[currentStep].component)
    ? cloneElement(steps[currentStep].component, {
        formData,
        updateFormData,
      })
    : steps[currentStep].component

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="text-2xl font-bold">
          {steps[currentStep].title}
        </CardTitle>
        <div className="mt-4">
          <Progress value={progress} className="h-2" />
          <p className="text-sm text-muted-foreground mt-2">
            Step {currentStep + 1} of {steps.length}
          </p>
        </div>
      </CardHeader>
      <CardContent>
        <div className="min-h-[400px]">{currentStepComponent}</div>
        <div className="flex justify-between mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0 || isLoading}
          >
            Previous
          </Button>
          {currentStep < steps.length - 1 ? (
            <Button
              type="button"
              onClick={handleNext}
              disabled={isLoading}
            >
              Next
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? "Creating Profile..." : "Complete Profile"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

