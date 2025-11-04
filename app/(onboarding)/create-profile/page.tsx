"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { createClient } from "@/utils/supabase/client"
import { MultiStepForm } from "@/components/profile/multi-step-form"
import { useToast } from "@/hooks/use-toast"
import Step1BasicInfo from "@/components/profile/steps/step1-basic-info"
import Step2BioInterests from "@/components/profile/steps/step2-bio-interests"
import Step3Photos from "@/components/profile/steps/step3-photos"
import Step4OptionalDetails from "@/components/profile/steps/step4-optional-details"

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  age: z.number().min(18).max(100),
  gender: z.string().min(1, "Gender is required"),
  bio: z.string().max(500, "Bio must be 500 characters or less"),
  interests: z.array(z.string()).min(1, "Select at least one interest"),
  photos: z.array(z.string()).min(1, "At least one photo is required"),
  occupation: z.string().optional(),
  education: z.string().optional(),
  location: z.string().optional(),
})

type ProfileFormData = z.infer<typeof profileSchema>

export default function CreateProfilePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const supabase = createClient()

  const steps = [
    {
      id: "basic-info",
      title: "Basic Information",
      component: <Step1BasicInfo />,
    },
    {
      id: "bio-interests",
      title: "Bio & Interests",
      component: <Step2BioInterests />,
    },
    {
      id: "photos",
      title: "Profile Photos",
      component: <Step3Photos />,
    },
    {
      id: "optional",
      title: "Additional Details",
      component: <Step4OptionalDetails />,
    },
  ]

  const calculateCompletionPercentage = (data: Partial<ProfileFormData>) => {
    const fields = [
      "name",
      "age",
      "gender",
      "bio",
      "interests",
      "photos",
      "occupation",
      "education",
      "location",
    ]
    const completedFields = fields.filter((field) => {
      const value = data[field as keyof ProfileFormData]
      if (Array.isArray(value)) return value.length > 0
      return value !== undefined && value !== ""
    })
    return Math.round((completedFields.length / fields.length) * 100)
  }

  const handleSaveProgress = async (step: number, data: any) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const completionPercentage = calculateCompletionPercentage(data)

      await supabase.from("profiles").upsert({
        id: user.id,
        ...data,
        profile_completion_percentage: completionPercentage,
      })
    } catch (error) {
      console.error("Error saving progress:", error)
    }
  }

  const handleSubmit = async (data: any) => {
    setIsLoading(true)
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        toast({
          title: "Error",
          description: "You must be logged in to create a profile.",
          variant: "destructive",
        })
        router.push("/login")
        return
      }

      // Validate the complete form data
      const validatedData = profileSchema.parse(data)
      const completionPercentage = calculateCompletionPercentage(validatedData)

      // Insert or update profile
      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        name: validatedData.name,
        age: validatedData.age,
        gender: validatedData.gender,
        bio: validatedData.bio,
        interests: validatedData.interests,
        photo_urls: validatedData.photos,
        occupation: validatedData.occupation,
        education: validatedData.education,
        location: validatedData.location,
        profile_completion_percentage: completionPercentage,
      })

      if (error) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        })
        return
      }

      toast({
        title: "Success!",
        description: "Your profile has been created successfully.",
      })

      // Redirect to daily cards (will be created in Epic 2)
      router.push("/cards")
    } catch (error) {
      if (error instanceof z.ZodError) {
        toast({
          title: "Validation Error",
          description: error.errors[0].message,
          variant: "destructive",
        })
      } else {
        toast({
          title: "Error",
          description: "An unexpected error occurred. Please try again.",
          variant: "destructive",
        })
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
      <MultiStepForm
        steps={steps}
        onSubmit={handleSubmit}
        onSaveProgress={handleSaveProgress}
        isLoading={isLoading}
      />
    </div>
  )
}

