"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import { Match, Profile } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Heart, MessageCircle, Sparkles, User } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { motion } from "framer-motion"

interface MatchWithProfile extends Match {
  matched_profile: Profile | null
}

export default function MatchesPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [matches, setMatches] = useState<MatchWithProfile[]>([])

  useEffect(() => {
    fetchMatches()
  }, [])

  const fetchMatches = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/matches")

      if (!response.ok) {
        throw new Error("Failed to fetch matches")
      }

      const data = await response.json()
      setMatches(data.matches || [])
    } catch (error) {
      console.error("Error fetching matches:", error)
      toast({
        title: "Error",
        description: "Failed to load your matches",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const formatMatchDate = (dateString?: string) => {
    if (!dateString) return "Recently"
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return "Today"
    if (diffDays === 1) return "Yesterday"
    if (diffDays < 7) return `${diffDays} days ago`
    return date.toLocaleDateString()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="bg-purple-800/50 border-purple-500/50">
                <Skeleton className="h-48 w-full bg-purple-700/50" />
                <CardContent className="p-4 space-y-2">
                  <Skeleton className="h-6 w-3/4 bg-purple-700/50" />
                  <Skeleton className="h-4 w-full bg-purple-700/50" />
                  <Skeleton className="h-4 w-2/3 bg-purple-700/50" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 mb-4">
            <Sparkles className="h-8 w-8 text-yellow-400" />
            <h1 className="text-4xl font-bold text-white">Your Matches</h1>
            <Sparkles className="h-8 w-8 text-yellow-400" />
          </div>
          <p className="text-purple-200 text-lg">
            {matches.length === 0
              ? "You haven't matched with anyone yet"
              : `${matches.length} ${matches.length === 1 ? "match" : "matches"} found`}
          </p>
        </motion.div>

        {/* Matches Grid */}
        {matches.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Card className="bg-purple-800/50 border-purple-500/50 p-12 max-w-md mx-auto">
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-purple-700/50 rounded-full">
                  <Heart className="h-12 w-12 text-purple-300" />
                </div>
                <h2 className="text-2xl font-bold text-white">No Matches Yet</h2>
                <p className="text-purple-200 text-center">
                  Keep swiping through your daily deck to find matches! When someone you like
                  also likes you back, you'll see them here.
                </p>
                <Button
                  onClick={() => router.push("/cards")}
                  className="bg-purple-600 hover:bg-purple-700 text-white mt-4"
                >
                  View Daily Deck
                </Button>
              </div>
            </Card>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches.map((match, index) => (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-gradient-to-br from-purple-800/80 to-indigo-900/80 border-purple-500/50 overflow-hidden hover:border-purple-400/70 transition-colors">
                  <div className="relative h-64 bg-gradient-to-br from-purple-600 to-indigo-600">
                    {match.matched_profile?.photo_urls?.[0] ? (
                      <img
                        src={match.matched_profile.photo_urls[0]}
                        alt={match.matched_profile.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="text-6xl font-bold text-white/30">
                          {match.matched_profile?.name?.charAt(0).toUpperCase() || (
                            <User className="h-24 w-24" />
                          )}
                        </div>
                      </div>
                    )}
                    {/* Match Badge */}
                    <div className="absolute top-3 right-3 bg-green-500/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center gap-1">
                      <Heart className="h-4 w-4 text-white fill-white" />
                      <span className="text-white text-xs font-semibold">MATCH</span>
                    </div>
                    {/* Match Date */}
                    <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm px-2 py-1 rounded">
                      <span className="text-white text-xs">{formatMatchDate(match.created_at)}</span>
                    </div>
                  </div>
                  <CardContent className="p-4">
                    <h3 className="text-xl font-bold text-white mb-1">
                      {match.matched_profile?.name || "Unknown"}
                      {match.matched_profile?.age && (
                        <span className="text-purple-300 font-normal ml-2">
                          {match.matched_profile.age}
                        </span>
                      )}
                    </h3>
                    {match.matched_profile?.bio && (
                      <p className="text-purple-200 text-sm line-clamp-2 mb-3">
                        {match.matched_profile.bio}
                      </p>
                    )}
                    {match.matched_profile?.interests && match.matched_profile.interests.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-4">
                        {match.matched_profile.interests.slice(0, 3).map((interest, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-purple-700/50 text-purple-200 text-xs rounded-full"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button
                        onClick={() => router.push(`/messages/${match.matched_profile?.id}`)}
                        className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Message
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => {
                          // TODO: Navigate to full profile view
                          router.push(`/profile/${match.matched_profile?.id}`)
                        }}
                        className="border-purple-500 text-purple-200 hover:bg-purple-800"
                      >
                        View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

