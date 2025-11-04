"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Profile } from "@/types"
import { CompatibilityScore } from "@/lib/matching/compatibility"
import ProfileCard from "./profile-card"
import { DailyDeck } from "@/types"
import { Heart, X } from "lucide-react"
import ProgressIndicator from "./progress-indicator"
import Celebration from "./celebration"
import WarningModal from "./warning-modal"

interface CardStackProps {
  profiles: Profile[]
  compatibilityScores: CompatibilityScore[]
  deck: DailyDeck
  onLike: (profileId: string) => Promise<void>
  onPass: (profileId: string) => Promise<void>
  likesCount: number
  onLikesCountChange: (count: number) => void
  onDeckComplete?: () => void
}

export default function CardStack({
  profiles,
  compatibilityScores,
  deck,
  onLike,
  onPass,
  likesCount,
  onLikesCountChange,
  onDeckComplete,
}: CardStackProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [swipeDirection, setSwipeDirection] = useState<"left" | "right" | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)
  const [showWarning, setShowWarning] = useState(false)
  const [hasCelebrated, setHasCelebrated] = useState(false)

  const currentProfile = currentIndex < profiles.length ? profiles[currentIndex] : null
  const currentCompatibility = currentIndex < compatibilityScores.length ? compatibilityScores[currentIndex] : null
  const isOracle = currentProfile ? (deck.oracle_profile_ids?.includes(currentProfile.id) ?? false) : false

  const handleSwipe = async (direction: "left" | "right") => {
    if (isProcessing || !currentProfile) return
    
    setIsProcessing(true)
    setSwipeDirection(direction)
    
    try {
      if (direction === "left") {
        await onPass(currentProfile.id)
      } else {
        await onLike(currentProfile.id)
        const newLikesCount = likesCount + 1
        onLikesCountChange(newLikesCount)
        
        // Show celebration when 5 likes reached
        if (newLikesCount === 5 && !hasCelebrated) {
          setHasCelebrated(true)
          setTimeout(() => {
            setShowCelebration(true)
          }, 500)
        }
      }
      
      // Wait for animation to complete
      setTimeout(() => {
        const nextIndex = currentIndex + 1
        const finalLikesCount = direction === "right" ? likesCount + 1 : likesCount
        
        // Check if deck is complete and show warning if needed
        if (nextIndex >= profiles.length) {
          if (finalLikesCount < 5) {
            setShowWarning(true)
          } else if (finalLikesCount === 5 && onDeckComplete) {
            // Small delay before redirecting to completion page
            setTimeout(() => {
              onDeckComplete()
            }, 1000)
          }
        }
        
        setCurrentIndex(nextIndex)
        setSwipeDirection(null)
        setIsProcessing(false)
      }, 300)
    } catch (error) {
      console.error("Error processing action:", error)
      setSwipeDirection(null)
      setIsProcessing(false)
    }
  }

  const handleCelebrationComplete = () => {
    setShowCelebration(false)
  }

  const handleWarningConfirm = () => {
    setShowWarning(false)
    // User can continue browsing
  }

  const handleWarningCancel = () => {
    setShowWarning(false)
  }

  const handleLike = () => {
    handleSwipe("right")
  }

  const handlePass = () => {
    handleSwipe("left")
  }

  // Show next few cards stacked behind
  const visibleCards = 3
  const remainingCards = profiles.length - currentIndex
  const cardsRemaining = remainingCards

  return (
    <>
      {/* Progress Indicator */}
      <ProgressIndicator
        likesCount={likesCount}
        cardsRemaining={cardsRemaining}
        totalCards={profiles.length}
      />

      {/* Celebration Modal */}
      <Celebration
        show={showCelebration}
        onComplete={handleCelebrationComplete}
      />

      {/* Warning Modal */}
      <WarningModal
        show={showWarning}
        likesCount={likesCount}
        onConfirm={handleWarningConfirm}
        onCancel={handleWarningCancel}
      />

      <div className="relative w-full max-w-md h-[600px] mx-auto">
      <AnimatePresence mode="wait">
        {currentIndex < profiles.length ? (
          <div key={currentIndex}>
            {/* Background stacked cards */}
            {Array.from({ length: Math.min(visibleCards - 1, remainingCards - 1) }).map(
              (_, idx) => {
                const profileIndex = currentIndex + idx + 1
                if (profileIndex >= profiles.length) return null
                
                const profile = profiles[profileIndex]
                const compatibility = compatibilityScores[profileIndex]
                const isOracleCard = deck.oracle_profile_ids?.includes(profile.id) ?? false

                return (
                  <ProfileCard
                    key={profile.id}
                    profile={profile}
                    compatibility={compatibility}
                    isOracle={isOracleCard}
                    index={idx + 1}
                  />
                )
              }
            )}

            {/* Current card */}
            {currentProfile && currentCompatibility && (
              <ProfileCard
                key={currentProfile.id}
                profile={currentProfile}
                compatibility={currentCompatibility}
                isOracle={isOracle}
                index={0}
                onSwipe={handleSwipe}
                swipeDirection={swipeDirection}
                isDragging={isDragging}
              />
            )}
          </div>
        ) : (
          <div key="empty" className="flex items-center justify-center h-full">
            <p className="text-white text-xl">No more cards!</p>
          </div>
        )}
      </AnimatePresence>

      {/* Action Buttons */}
      {currentIndex < profiles.length && (
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-6 z-50">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePass}
            disabled={isProcessing}
            className="w-16 h-16 rounded-full bg-red-500/90 hover:bg-red-600 flex items-center justify-center shadow-lg border-2 border-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="h-8 w-8 text-white" />
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleLike}
            disabled={isProcessing || likesCount >= 5}
            className="w-16 h-16 rounded-full bg-green-500/90 hover:bg-green-600 flex items-center justify-center shadow-lg border-2 border-white/20 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Heart className="h-8 w-8 text-white fill-white" />
          </motion.button>
        </div>
      )}
      </div>
    </>
  )
}

