"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { createClient } from "@/utils/supabase/client"
import { Profile } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form"
import { Upload, X, Loader2, ArrowLeft, Save } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { motion } from "framer-motion"

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  age: z.number().min(18, "You must be at least 18").max(100).optional(),
  gender: z.string().min(1, "Gender is required"),
  bio: z.string().max(500, "Bio must be less than 500 characters").optional(),
  interests: z.array(z.string()).optional(),
  occupation: z.string().optional(),
  education: z.string().optional(),
  location: z.string().optional(),
  photo_urls: z.array(z.string()).optional(),
})

type ProfileFormValues = z.infer<typeof profileSchema>

export default function EditProfilePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [photos, setPhotos] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
  const MAX_PHOTOS = 6

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      age: undefined,
      gender: "",
      bio: "",
      interests: [],
      occupation: "",
      education: "",
      location: "",
      photo_urls: [],
    },
  })

  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/profile")

      if (!response.ok) {
        throw new Error("Failed to fetch profile")
      }

      const data = await response.json()
      const profile: Profile = data.profile

      // Set form values
      form.reset({
        name: profile.name || "",
        age: profile.age,
        gender: profile.gender || "",
        bio: profile.bio || "",
        interests: profile.interests || [],
        occupation: profile.occupation || "",
        education: profile.education || "",
        location: profile.location || "",
        photo_urls: profile.photo_urls || [],
      })

      setPhotos(profile.photo_urls || [])
    } catch (error) {
      console.error("Error fetching profile:", error)
      toast({
        title: "Error",
        description: "Failed to load your profile",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    if (photos.length + files.length > MAX_PHOTOS) {
      toast({
        title: "Too many photos",
        description: `You can upload up to ${MAX_PHOTOS} photos.`,
        variant: "destructive",
      })
      return
    }

    setUploading(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        toast({
          title: "Error",
          description: "You must be logged in to upload photos.",
          variant: "destructive",
        })
        return
      }

      const uploadedUrls: string[] = []

      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          toast({
            title: "Invalid file type",
            description: "Please upload JPG or PNG images only.",
            variant: "destructive",
          })
          continue
        }

        if (file.size > MAX_FILE_SIZE) {
          toast({
            title: "File too large",
            description: "Photos must be less than 5MB.",
            variant: "destructive",
          })
          continue
        }

        const fileExt = file.name.split(".").pop()
        const fileName = `${user.id}/${Date.now()}.${fileExt}`
        const filePath = `profiles/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from("profile-photos")
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
          })

        if (uploadError) {
          toast({
            title: "Upload failed",
            description: uploadError.message,
            variant: "destructive",
          })
          continue
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from("profile-photos").getPublicUrl(filePath)

        uploadedUrls.push(publicUrl)
      }

      const newPhotos = [...photos, ...uploadedUrls]
      setPhotos(newPhotos)
      form.setValue("photo_urls", newPhotos)
    } catch (error) {
      console.error("Error uploading photos:", error)
      toast({
        title: "Error",
        description: "Failed to upload photos",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index)
    setPhotos(newPhotos)
    form.setValue("photo_urls", newPhotos)
  }

  const reorderPhoto = (fromIndex: number, toIndex: number) => {
    const newPhotos = [...photos]
    const [removed] = newPhotos.splice(fromIndex, 1)
    newPhotos.splice(toIndex, 0, removed)
    setPhotos(newPhotos)
    form.setValue("photo_urls", newPhotos)
  }

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      setSaving(true)

      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          photo_urls: photos,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to update profile")
      }

      toast({
        title: "Success!",
        description: "Your profile has been updated successfully.",
      })

      router.push("/profile")
    } catch (error) {
      console.error("Error updating profile:", error)
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to update profile",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const [interestInput, setInterestInput] = useState("")

  const addInterest = () => {
    if (!interestInput.trim()) return

    const currentInterests = form.getValues("interests") || []
    if (currentInterests.includes(interestInput.trim())) {
      toast({
        title: "Duplicate interest",
        description: "This interest is already added.",
        variant: "destructive",
      })
      return
    }

    const newInterests = [...currentInterests, interestInput.trim()]
    form.setValue("interests", newInterests)
    setInterestInput("")
  }

  const removeInterest = (interest: string) => {
    const currentInterests = form.getValues("interests") || []
    form.setValue(
      "interests",
      currentInterests.filter((i) => i !== interest)
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-purple-800/50 border-purple-500/50">
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-8 w-1/2 bg-purple-700/50" />
              <Skeleton className="h-32 w-full bg-purple-700/50" />
              <Skeleton className="h-32 w-full bg-purple-700/50" />
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <Button
            variant="outline"
            onClick={() => router.push("/profile")}
            className="mb-4 border-purple-500 text-purple-200 hover:bg-purple-800"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Profile
          </Button>
          <h1 className="text-4xl font-bold text-white">Edit Profile</h1>
        </motion.div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Information */}
            <Card className="bg-purple-800/50 border-purple-500/50">
              <CardHeader>
                <CardTitle className="text-white">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-purple-200">Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Your full name"
                          className="bg-purple-900/50 border-purple-600 text-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-purple-200">Age</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Your age"
                            className="bg-purple-900/50 border-purple-600 text-white"
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value
                                ? parseInt(e.target.value, 10)
                                : undefined
                              field.onChange(value)
                            }}
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-purple-200">Gender</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className="bg-purple-900/50 border-purple-600 text-white">
                              <SelectValue placeholder="Select gender" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="non-binary">Non-binary</SelectItem>
                            <SelectItem value="prefer-not-to-say">
                              Prefer not to say
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-purple-200">Location</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="City, State"
                          className="bg-purple-900/50 border-purple-600 text-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Bio */}
            <Card className="bg-purple-800/50 border-purple-500/50">
              <CardHeader>
                <CardTitle className="text-white">About Me</CardTitle>
              </CardHeader>
              <CardContent>
                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-purple-200">Bio</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Tell us about yourself..."
                          className="bg-purple-900/50 border-purple-600 text-white min-h-[120px]"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className="text-purple-300">
                        {field.value?.length || 0}/500 characters
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Interests */}
            <Card className="bg-purple-800/50 border-purple-500/50">
              <CardHeader>
                <CardTitle className="text-white">Interests</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Add an interest"
                    className="bg-purple-900/50 border-purple-600 text-white"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault()
                        addInterest()
                      }
                    }}
                  />
                  <Button
                    type="button"
                    onClick={addInterest}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                  >
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {form.watch("interests")?.map((interest, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-purple-700/50 text-purple-200 rounded-full text-sm flex items-center gap-2"
                    >
                      {interest}
                      <button
                        type="button"
                        onClick={() => removeInterest(interest)}
                        className="hover:text-red-400"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Additional Details */}
            <Card className="bg-purple-800/50 border-purple-500/50">
              <CardHeader>
                <CardTitle className="text-white">Additional Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="occupation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-purple-200">Occupation</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Your job title"
                          className="bg-purple-900/50 border-purple-600 text-white"
                          {...field}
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
                      <FormLabel className="text-purple-200">Education</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Your education level"
                          className="bg-purple-900/50 border-purple-600 text-white"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Photos */}
            <Card className="bg-purple-800/50 border-purple-500/50">
              <CardHeader>
                <CardTitle className="text-white">Photos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden group">
                      <img
                        src={photo}
                        alt={`Photo ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        {index > 0 && (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => reorderPhoto(index, index - 1)}
                            className="bg-white/90"
                          >
                            ↑
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => removePhoto(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                        {index < photos.length - 1 && (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => reorderPhoto(index, index + 1)}
                            className="bg-white/90"
                          >
                            ↓
                          </Button>
                        )}
                      </div>
                      {index === 0 && (
                        <div className="absolute top-2 left-2 bg-yellow-500 text-black text-xs px-2 py-1 rounded font-semibold">
                          Primary
                        </div>
                      )}
                    </div>
                  ))}
                  {photos.length < MAX_PHOTOS && (
                    <div
                      className="aspect-square border-2 border-dashed border-purple-500 rounded-lg flex items-center justify-center cursor-pointer hover:border-purple-400 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {uploading ? (
                        <Loader2 className="h-8 w-8 animate-spin text-purple-400" />
                      ) : (
                        <Upload className="h-8 w-8 text-purple-400" />
                      )}
                    </div>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <p className="text-purple-300 text-sm">
                  Upload up to {MAX_PHOTOS} photos. The first photo is your primary photo.
                </p>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <div className="flex justify-end gap-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/profile")}
                className="border-purple-500 text-purple-200 hover:bg-purple-800"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}

