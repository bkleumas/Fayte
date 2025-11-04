"use client"

import { useState, useRef } from "react"
import { createClient } from "@/utils/supabase/client"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Upload, X, Loader2 } from "lucide-react"
import Image from "next/image"

interface Step3PhotosProps {
  formData?: any
  updateFormData?: (data: any) => void
}

export default function Step3Photos({
  formData,
  updateFormData,
}: Step3PhotosProps) {
  const [photos, setPhotos] = useState<string[]>(formData?.photos || [])
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { toast } = useToast()
  const supabase = createClient()

  const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
  const MAX_PHOTOS = 6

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
        // Validate file type
        if (!file.type.startsWith("image/")) {
          toast({
            title: "Invalid file type",
            description: "Please upload JPG or PNG images only.",
            variant: "destructive",
          })
          continue
        }

        // Validate file size
        if (file.size > MAX_FILE_SIZE) {
          toast({
            title: "File too large",
            description: "Photos must be less than 5MB.",
            variant: "destructive",
          })
          continue
        }

        // Upload to Supabase Storage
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

        // Get public URL
        const {
          data: { publicUrl },
        } = supabase.storage.from("profile-photos").getPublicUrl(filePath)

        uploadedUrls.push(publicUrl)
      }

      const updatedPhotos = [...photos, ...uploadedUrls]
      setPhotos(updatedPhotos)

      if (updateFormData) {
        updateFormData({
          photos: updatedPhotos,
        })
      }

      toast({
        title: "Success!",
        description: "Photos uploaded successfully.",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleRemovePhoto = (index: number) => {
    const updatedPhotos = photos.filter((_, i) => i !== index)
    setPhotos(updatedPhotos)
    if (updateFormData) {
      updateFormData({
        photos: updatedPhotos,
      })
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-muted-foreground mb-4">
          Upload at least 1 photo. You can upload up to {MAX_PHOTOS} photos.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/jpg"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          id="photo-upload"
          disabled={uploading || photos.length >= MAX_PHOTOS}
        />
        <label htmlFor="photo-upload">
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={uploading || photos.length >= MAX_PHOTOS}
            asChild
          >
            <span>
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Photos
                </>
              )}
            </span>
          </Button>
        </label>
      </div>

      {photos.length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {photos.map((photo, index) => (
            <div key={index} className="relative group">
              <div className="aspect-square rounded-lg overflow-hidden border">
                <img
                  src={photo}
                  alt={`Profile photo ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => handleRemovePhoto(index)}
              >
                <X className="h-4 w-4" />
              </Button>
              {index === 0 && (
                <div className="absolute bottom-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                  Primary
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {photos.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-8">
          No photos uploaded yet. Please upload at least one photo to continue.
        </p>
      )}
    </div>
  )
}

