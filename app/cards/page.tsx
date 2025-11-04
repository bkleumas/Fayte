"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import CardStack from "@/components/cards/card-stack"
import { Profile, DailyDeck } from "@/types"
import { CompatibilityScore } from "@/lib/matching/compatibility"
import { Skeleton } from "@/components/ui/skeleton"
import { Card } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import MatchCelebration from "@/components/cards/match-celebration"

interface DeckData {
  deck: DailyDeck
  profiles: Profile[]
  compatibilityScores: CompatibilityScore[]
}

export default function CardsPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [deckData, setDeckData] = useState<DeckData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [likesCount, setLikesCount] = useState(0)
  const [cardsViewed, setCardsViewed] = useState(0)
  const [showMatchCelebration, setShowMatchCelebration] = useState(false)
  const [matchedProfile, setMatchedProfile] = useState<Profile | null>(null)

  useEffect(() => {
    fetchDeck()
  }, [])

  useEffect(() => {
    if (deckData) {
      fetchActionCounts()
    }
  }, [deckData])

  const fetchActionCounts = async () => {
    if (!deckData) return

    try {
      const response = await fetch(`/api/actions/count?deckDate=${deckData.deck.deck_date}`)
      if (response.ok) {
        const data = await response.json()
        setLikesCount(data.likes || 0)
        setCardsViewed(data.totalActions || 0)
      }
    } catch (err) {
      console.error("Error fetching action counts:", err)
    }
  }

  const fetchDeck = async () => {
    try {
      setLoading(true)
      setError(null)

      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        router.push("/login")
        return
      }

      const response = await fetch("/api/deck")
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to fetch deck")
      }

      const data = await response.json()
      
      // Check if deck is already completed
      if (data.deck.completed) {
        router.push(`/deck-complete?date=${data.deck.deck_date}`)
        return
      }
      
      setDeckData(data)
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to load your daily deck"
      setError(errorMessage)
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async (profileId: string) => {
    if (!deckData) return

    try {
      const response = await fetch("/api/actions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profileId,
          actionType: "like",
          deckDate: deckData.deck.deck_date,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to save like")
      }

      const data = await response.json()

      // Update counts optimistically
      setLikesCount((prev) => prev + 1)
      setCardsViewed((prev) => prev + 1)

      // Check if this resulted in a match
      if (data.isMatch && data.matchedProfile) {
        setMatchedProfile(data.matchedProfile)
        setTimeout(() => {
          setShowMatchCelebration(true)
        }, 500)
      }
    } catch (err) {
      console.error("Error saving like:", err)
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to save like",
        variant: "destructive",
      })
      throw err
    }
  }

  const handlePass = async (profileId: string) => {
    if (!deckData) return

    try {
      const response = await fetch("/api/actions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profileId,
          actionType: "pass",
          deckDate: deckData.deck.deck_date,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to save pass")
      }

      // Update counts optimistically
      setCardsViewed((prev) => prev + 1)
    } catch (err) {
      console.error("Error saving pass:", err)
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to save pass",
        variant: "destructive",
      })
      throw err
    }
  }

  const handleDeckComplete = async () => {
    if (!deckData) return

    try {
      // Mark deck as completed
      const response = await fetch("/api/deck/complete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          deckDate: deckData.deck.deck_date,
        }),
      })

      if (response.ok) {
        // Redirect to completion page
        router.push(`/deck-complete?date=${deckData.deck.deck_date}`)
      } else {
        throw new Error("Failed to mark deck as complete")
      }
    } catch (error) {
      console.error("Error completing deck:", error)
      toast({
        title: "Error",
        description: "Failed to complete deck. Please try again.",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 flex items-center justify-center">
        <Card className="w-full max-w-md h-[600px] bg-purple-800/50 border-purple-500/50">
          <div className="p-6 space-y-4">
            <Skeleton className="h-[350px] w-full bg-purple-700/50" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-3/4 bg-purple-700/50" />
              <Skeleton className="h-4 w-1/2 bg-purple-700/50" />
              <Skeleton className="h-20 w-full bg-purple-700/50" />
            </div>
          </div>
        </Card>
      </div>
    )
  }

  if (error || !deckData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 flex items-center justify-center">
        <Card className="w-full max-w-md p-6 bg-purple-800/50 border-purple-500/50 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Unable to Load Deck</h2>
          <p className="text-purple-200 mb-6">{error || "No deck data available"}</p>
          <button
            onClick={fetchDeck}
            className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg"
          >
            Try Again
          </button>
        </Card>
      </div>
    )
  }

  if (deckData.profiles.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 flex items-center justify-center">
        <Card className="w-full max-w-md p-6 bg-purple-800/50 border-purple-500/50 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">No Cards Available</h2>
          <p className="text-purple-200">
            Your daily deck is empty. Please check back tomorrow!
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2">Your Daily Reading</h1>
          <p className="text-purple-200">
            {deckData.profiles.length} cards in your deck
          </p>
        </div>
        
        <CardStack
          profiles={deckData.profiles}
          compatibilityScores={deckData.compatibilityScores}
          deck={deckData.deck}
          onLike={handleLike}
          onPass={handlePass}
          likesCount={likesCount}
          onLikesCountChange={setLikesCount}
          onDeckComplete={handleDeckComplete}
        />

        {/* Match Celebration */}
        <MatchCelebration
          show={showMatchCelebration}
          matchedProfile={matchedProfile}
          onComplete={() => {
            setShowMatchCelebration(false)
            setMatchedProfile(null)
          }}
        />
      </div>
    </div>
  )
}
