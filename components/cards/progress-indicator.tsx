"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Progress } from "@/components/ui/progress"
import { Heart } from "lucide-react"

interface ProgressIndicatorProps {
  likesCount: number
  cardsRemaining: number
  totalCards: number
}

export default function ProgressIndicator({
  likesCount,
  cardsRemaining,
  totalCards,
}: ProgressIndicatorProps) {
  const cardsViewed = totalCards - cardsRemaining
  const progressPercentage = (cardsViewed / totalCards) * 100
  const likesPercentage = (likesCount / 5) * 100

  // This is handled in the parent component

  return (
    <div className="w-full max-w-md mx-auto mb-6">
      {/* Main Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-purple-200 text-sm font-semibold">
            Cards: {cardsViewed}/{totalCards}
          </span>
          <span className="text-purple-200 text-sm font-semibold">
            {cardsRemaining} remaining
          </span>
        </div>
        <Progress value={progressPercentage} className="h-2 bg-purple-800/50" />
      </div>

      {/* Likes Progress */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-white text-sm font-semibold flex items-center gap-2">
            <Heart className="h-4 w-4 fill-red-500 text-red-500" />
            Likes: {likesCount}/5
          </span>
          {likesCount === 5 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-yellow-400 text-xs font-bold"
            >
              ✨ Complete!
            </motion.span>
          )}
        </div>
        <Progress
          value={likesPercentage}
          className="h-2 bg-purple-800/50"
        />
      </div>

      {/* Progress Dots */}
      <div className="flex justify-center gap-2">
        {Array.from({ length: Math.min(20, totalCards) }).map((_, index) => {
          const cardIndex = Math.floor((index / Math.min(20, totalCards)) * totalCards)
          const isViewed = cardIndex < cardsViewed
          const isLiked = cardIndex < cardsViewed && likesCount > cardIndex

          return (
            <motion.div
              key={index}
              className={`h-2 w-2 rounded-full ${
                isLiked
                  ? "bg-green-500"
                  : isViewed
                  ? "bg-purple-400"
                  : "bg-purple-700/50"
              }`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.02 }}
            />
          )
        })}
      </div>
    </div>
  )
}

