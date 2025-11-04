"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion } from "framer-motion"
import { createClient } from "@/utils/supabase/client"
import { Profile } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import CountdownTimer from "@/components/cards/countdown-timer"
import { Sparkles, Heart, ArrowLeft, CheckCircle2, XCircle } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export default function DeckCompletePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [selectedProfiles, setSelectedProfiles] = useState<Profile[]>([])
  const [likesCount, setLikesCount] = useState(0)
  const [deckDate, setDeckDate] = useState<string>("")
  const [isComplete, setIsComplete] = useState(false)

  useEffect(() => {
    const date = searchParams.get("date") || new Date().toISOString().split("T")[0]
    setDeckDate(date)
    fetchSelectedProfiles(date)
    checkDeckStatus(date)
  }, [searchParams])

  const fetchSelectedProfiles = async (date: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/deck/selected?deckDate=${date}`)
      
      if (!response.ok) {
        throw new Error("Failed to fetch selected profiles")
      }

      const data = await response.json()
      setSelectedProfiles(data.profiles || [])
      setLikesCount(data.profiles?.length || 0)
    } catch (error) {
      console.error("Error fetching selected profiles:", error)
      toast({
        title: "Error",
        description: "Failed to load your selections",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const checkDeckStatus = async (date: string) => {
    try {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) return

      const { data: deck } = await supabase
        .from("daily_decks")
        .select("completed")
        .eq("user_id", user.id)
        .eq("deck_date", date)
        .single()

      setIsComplete(deck?.completed || false)
    } catch (error) {
      console.error("Error checking deck status:", error)
    }
  }

  const getNextDeckDate = () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(0, 0, 0, 0)
    return tomorrow
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 flex items-center justify-center">
        <Card className="w-full max-w-2xl p-6 bg-purple-800/50 border-purple-500/50">
          <div className="space-y-4">
            <Skeleton className="h-12 w-full bg-purple-700/50" />
            <Skeleton className="h-64 w-full bg-purple-700/50" />
            <Skeleton className="h-32 w-full bg-purple-700/50" />
          </div>
        </Card>
      </div>
    )
  }

  const isSuccess = likesCount === 5

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          {isSuccess ? (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="inline-block mb-4"
              >
                <CheckCircle2 className="h-16 w-16 text-green-400" />
              </motion.div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Reading Complete! ✨
              </h1>
              <p className="text-purple-200 text-lg">
                You've selected all 5 favorites
              </p>
            </>
          ) : (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200 }}
                className="inline-block mb-4"
              >
                <XCircle className="h-16 w-16 text-yellow-400" />
              </motion.div>
              <h1 className="text-4xl font-bold text-white mb-2">
                Incomplete Reading
              </h1>
              <p className="text-purple-200 text-lg">
                You selected {likesCount} {likesCount === 1 ? "like" : "likes"} out of 5
              </p>
            </>
          )}
        </motion.div>

        {/* Selected Profiles */}
        {selectedProfiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8"
          >
            <h2 className="text-2xl font-bold text-white mb-4 text-center">
              Your Selections
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {selectedProfiles.map((profile, index) => (
                <motion.div
                  key={profile.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 * index }}
                >
                  <Card className="bg-gradient-to-br from-purple-800/80 to-indigo-900/80 border-purple-500/50 overflow-hidden">
                    <div className="relative h-48 bg-gradient-to-br from-purple-600 to-indigo-600">
                      {profile.photo_urls?.[0] ? (
                        <img
                          src={profile.photo_urls[0]}
                          alt={profile.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <div className="text-4xl font-bold text-white/30">
                            {profile.name.charAt(0).toUpperCase()}
                          </div>
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-full">
                        <Heart className="h-4 w-4 text-red-500 fill-red-500" />
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="text-lg font-bold text-white mb-1">
                        {profile.name}
                        {profile.age && (
                          <span className="text-purple-300 font-normal ml-2">
                            {profile.age}
                          </span>
                        )}
                      </h3>
                      {profile.bio && (
                        <p className="text-purple-200 text-sm line-clamp-2 mb-2">
                          {profile.bio}
                        </p>
                      )}
                      {profile.interests && profile.interests.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {profile.interests.slice(0, 3).map((interest, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-0.5 bg-purple-700/50 text-purple-200 text-xs rounded-full"
                            >
                              {interest}
                            </span>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Message */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-center mb-8"
        >
          <Card className="bg-purple-800/50 border-purple-500/50 p-6">
            {isSuccess ? (
              <div>
                <p className="text-purple-200 text-lg mb-4">
                  Your selections have been recorded! The universe will work its magic.
                </p>
                <p className="text-purple-300 text-sm mb-6">
                  Return tomorrow for your next daily reading.
                </p>
              </div>
            ) : (
              <div>
                <p className="text-purple-200 text-lg mb-4">
                  You need to select exactly 5 likes to complete your daily reading.
                </p>
                <p className="text-purple-300 text-sm">
                  You can continue browsing your deck to find more matches.
                </p>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Countdown Timer */}
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="mb-8"
          >
            <CountdownTimer targetDate={getNextDeckDate()} />
          </motion.div>
        )}

        {/* Lock Message */}
        {isComplete && isSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="text-center mb-6"
          >
            <Card className="bg-yellow-900/30 border-yellow-500/50 p-4">
              <p className="text-yellow-200 text-sm">
                🔒 Your selections are locked. You cannot change them after completion.
              </p>
            </Card>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex justify-center gap-4"
        >
          {isComplete && isSuccess ? (
            <Button
              variant="outline"
              onClick={() => router.push("/")}
              className="border-purple-500 text-purple-200 hover:bg-purple-800"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => router.push("/cards")}
                className="border-purple-500 text-purple-200 hover:bg-purple-800"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Cards
              </Button>
              {!isSuccess && (
                <Button
                  onClick={() => router.push("/cards")}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  Continue Selection
                </Button>
              )}
            </>
          )}
        </motion.div>
      </div>
    </div>
  )
}

