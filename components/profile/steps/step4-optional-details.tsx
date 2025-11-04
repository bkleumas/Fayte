"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"

const step4Schema = z.object({
  occupation: z.string().optional(),
  education: z.string().optional(),
  location: z.string().optional(),
})

type Step4FormValues = z.infer<typeof step4Schema>

interface Step4OptionalDetailsProps {
  formData?: any
  updateFormData?: (data: any) => void
}

export default function Step4OptionalDetails({
  formData,
  updateFormData,
}: Step4OptionalDetailsProps) {
  const form = useForm<Step4FormValues>({
    resolver: zodResolver(step4Schema),
    defaultValues: {
      occupation: formData?.occupation || "",
      education: formData?.education || "",
      location: formData?.location || "",
    },
  })

  const handleChange = (field: keyof Step4FormValues, value: string) => {
    form.setValue(field, value)
    if (updateFormData) {
      updateFormData({
        [field]: value,
      })
    }
  }

  return (
    <Form {...form}>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground mb-4">
          These fields are optional but help us create better matches for you.
        </p>
        <FormField
          control={form.control}
          name="occupation"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Occupation</FormLabel>
              <FormControl>
                <Input
                  placeholder="What do you do?"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e)
                    handleChange("occupation", e.target.value)
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="education"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Education</FormLabel>
              <FormControl>
                <Input
                  placeholder="Your education level"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e)
                    handleChange("education", e.target.value)
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input
                  placeholder="City, State/Country"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e)
                    handleChange("location", e.target.value)
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </Form>
  )
}

