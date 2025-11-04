"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import { Profile } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Edit, User, MapPin, Briefcase, GraduationCap, Heart, Sparkles } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { motion } from "framer-motion"
import { Progress } from "@/components/ui/progress"
import { getTarotCardForProfile, getTarotCardDescription } from "@/lib/tarot/cards"

export default function ProfilePage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<Profile | null>(null)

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
      setProfile(data.profile)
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-purple-800/50 border-purple-500/50">
            <Skeleton className="h-64 w-full bg-purple-700/50" />
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-8 w-1/2 bg-purple-700/50" />
              <Skeleton className="h-4 w-full bg-purple-700/50" />
              <Skeleton className="h-4 w-3/4 bg-purple-700/50" />
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-purple-800/50 border-purple-500/50 p-12 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">No Profile Found</h2>
            <p className="text-purple-200 mb-6">
              You need to create a profile first.
            </p>
            <Button
              onClick={() => router.push("/create-profile")}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              Create Profile
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  const tarotCard = getTarotCardForProfile(profile.id)
  const tarotDescription = getTarotCardDescription(tarotCard)
  const primaryPhoto = profile.photo_urls?.[0]

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header with Edit Button */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-6"
        >
          <h1 className="text-4xl font-bold text-white">My Profile</h1>
          <Button
            onClick={() => router.push("/profile/edit")}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        </motion.div>

        {/* Profile Completion */}
        {profile.profile_completion_percentage !== undefined && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <Card className="bg-purple-800/50 border-purple-500/50">
              <CardContent className="p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-purple-200 text-sm font-semibold">
                    Profile Completion
                  </span>
                  <span className="text-white font-bold">
                    {profile.profile_completion_percentage}%
                  </span>
                </div>
                <Progress
                  value={profile.profile_completion_percentage}
                  className="h-2 bg-purple-700/50"
                />
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Main Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-gradient-to-br from-purple-800/80 to-indigo-900/80 border-purple-500/50 overflow-hidden">
            {/* Profile Photo */}
            <div className="relative h-96 bg-gradient-to-b from-purple-700 to-purple-900">
              {primaryPhoto ? (
                <img
                  src={primaryPhoto}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-8xl font-bold text-white/30">
                    {profile.name.charAt(0).toUpperCase()}
                  </div>
                </div>
              )}

              {/* Tarot Card Badge */}
              <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm text-purple-200 px-3 py-1 rounded-full text-sm font-semibold border border-purple-400/30 flex items-center gap-1">
                <Sparkles className="h-4 w-4" />
                {tarotCard}
              </div>

              {/* Preview Badge */}
              <div className="absolute top-4 right-4 bg-yellow-500/90 backdrop-blur-sm text-black px-3 py-1 rounded-full text-xs font-semibold">
                Preview Mode
              </div>
            </div>

            <CardContent className="p-6">
              {/* Name and Age */}
              <div className="mb-4">
                <h2 className="text-3xl font-bold text-white mb-1">
                  {profile.name}
                  {profile.age && (
                    <span className="text-purple-300 font-normal ml-2">
                      {profile.age}
                    </span>
                  )}
                </h2>
                {profile.location && (
                  <div className="flex items-center gap-1 text-purple-300 mt-1">
                    <MapPin className="h-4 w-4" />
                    <span>{profile.location}</span>
                  </div>
                )}
              </div>

              {/* Bio */}
              {profile.bio && (
                <div className="mb-6">
                  <h3 className="text-purple-300 text-sm font-semibold mb-2">ABOUT</h3>
                  <p className="text-purple-100 leading-relaxed">{profile.bio}</p>
                </div>
              )}

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {profile.occupation && (
                  <div className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-purple-400" />
                    <div>
                      <p className="text-purple-300 text-xs font-semibold">OCCUPATION</p>
                      <p className="text-white">{profile.occupation}</p>
                    </div>
                  </div>
                )}
                {profile.education && (
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-purple-400" />
                    <div>
                      <p className="text-purple-300 text-xs font-semibold">EDUCATION</p>
                      <p className="text-white">{profile.education}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Interests */}
              {profile.interests && profile.interests.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-purple-300 text-sm font-semibold mb-3 flex items-center gap-2">
                    <Heart className="h-4 w-4" />
                    INTERESTS
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.map((interest, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-purple-700/50 text-purple-200 text-sm rounded-full border border-purple-600/50"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Photo Gallery */}
              {profile.photo_urls && profile.photo_urls.length > 1 && (
                <div className="mb-6">
                  <h3 className="text-purple-300 text-sm font-semibold mb-3">PHOTOS</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {profile.photo_urls.slice(1, 7).map((photo, idx) => (
                      <div key={idx} className="aspect-square rounded-lg overflow-hidden">
                        <img
                          src={photo}
                          alt={`${profile.name} photo ${idx + 2}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tarot Card Description */}
              <div className="pt-4 border-t border-purple-700/50">
                <p className="text-purple-400 text-sm italic">"{tarotDescription}"</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}

