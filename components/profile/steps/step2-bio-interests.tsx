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
import { Checkbox } from "@/components/ui/checkbox"

const step2Schema = z.object({
  bio: z.string().max(500, "Bio must be 500 characters or less"),
  interests: z.array(z.string()).min(1, "Select at least one interest"),
})

type Step2FormValues = z.infer<typeof step2Schema>

interface Step2BioInterestsProps {
  formData?: any
  updateFormData?: (data: any) => void
}

const availableInterests = [
  "Travel",
  "Music",
  "Sports",
  "Reading",
  "Cooking",
  "Art",
  "Photography",
  "Gaming",
  "Movies",
  "Fitness",
  "Yoga",
  "Dancing",
  "Hiking",
  "Technology",
  "Fashion",
  "Writing",
  "Gardening",
  "Pets",
  "Volunteering",
  "Food",
]

export default function Step2BioInterests({
  formData,
  updateFormData,
}: Step2BioInterestsProps) {
  const form = useForm<Step2FormValues>({
    resolver: zodResolver(step2Schema),
    defaultValues: {
      bio: formData?.bio || "",
      interests: formData?.interests || [],
    },
  })

  const handleInterestChange = (interest: string, checked: boolean) => {
    const currentInterests = form.getValues("interests") || []
    const updatedInterests = checked
      ? [...currentInterests, interest]
      : currentInterests.filter((i) => i !== interest)
    form.setValue("interests", updatedInterests)
    if (updateFormData) {
      updateFormData({
        interests: updatedInterests,
      })
    }
  }

  const bioLength = form.watch("bio")?.length || 0

  return (
    <Form {...form}>
      <div className="space-y-4">
        <FormField
          control={form.control}
          name="bio"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bio</FormLabel>
              <FormControl>
                <textarea
                  className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Tell us about yourself..."
                  maxLength={500}
                  {...field}
                  onChange={(e) => {
                    field.onChange(e)
                    if (updateFormData) {
                      updateFormData({
                        bio: e.target.value,
                      })
                    }
                  }}
                />
              </FormControl>
              <div className="flex justify-between">
                <FormMessage />
                <span className="text-xs text-muted-foreground">
                  {bioLength}/500 characters
                </span>
              </div>
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="interests"
          render={() => (
            <FormItem>
              <FormLabel>Interests</FormLabel>
              <div className="grid grid-cols-2 gap-3 mt-2">
                {availableInterests.map((interest) => (
                  <FormField
                    key={interest}
                    control={form.control}
                    name="interests"
                    render={({ field }) => {
                      return (
                        <FormItem
                          key={interest}
                          className="flex flex-row items-start space-x-3 space-y-0"
                        >
                          <FormControl>
                            <Checkbox
                              checked={field.value?.includes(interest)}
                              onCheckedChange={(checked) => {
                                handleInterestChange(interest, checked as boolean)
                              }}
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal cursor-pointer">
                            {interest}
                          </FormLabel>
                        </FormItem>
                      )
                    }}
                  />
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </Form>
  )
}

