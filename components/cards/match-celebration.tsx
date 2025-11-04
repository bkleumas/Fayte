"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Heart, Sparkles, Star, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { Profile } from "@/types"

interface MatchCelebrationProps {
  show: boolean
  matchedProfile: Profile | null
  onComplete: () => void
}

export default function MatchCelebration({
  show,
  matchedProfile,
  onComplete,
}: MatchCelebrationProps) {
  const router = useRouter()

  const handleViewMatches = () => {
    onComplete()
    router.push("/matches")
  }

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
            onClick={onComplete}
          >
            {/* Celebration Content */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 15,
              }}
              className="bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 p-8 rounded-2xl border-2 border-green-400 shadow-2xl text-center max-w-md mx-4 relative"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={onComplete}
                className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-white" />
              </button>

              {/* Match Icon */}
              <div className="relative mb-6">
                <motion.div
                  animate={{
                    rotate: [0, 360],
                    scale: [1, 1.2, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="inline-block"
                >
                  <div className="relative">
                    <Heart className="h-20 w-20 text-green-400 fill-green-400" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Heart className="h-12 w-12 text-red-500 fill-red-500" />
                    </div>
                  </div>
                </motion.div>

                {/* Stars around */}
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{
                      opacity: [0, 1, 0],
                      scale: [0, 1, 0],
                      rotate: [0, 180],
                    }}
                    transition={{
                      duration: 2,
                      repeat: Infinity,
                      delay: i * 0.3,
                      ease: "easeInOut",
                    }}
                    className="absolute"
                    style={{
                      top: `${50 + 50 * Math.cos((i * Math.PI * 2) / 6)}%`,
                      left: `${50 + 50 * Math.sin((i * Math.PI * 2) / 6)}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    <Sparkles className="h-6 w-6 text-yellow-400 fill-yellow-400" />
                  </motion.div>
                ))}
              </div>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-4xl font-bold text-white mb-2"
              >
                It's a Match! ✨
              </motion.h2>

              {matchedProfile && (
                <>
                  <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-purple-200 mb-4 text-lg"
                  >
                    {matchedProfile.name} likes you too!
                  </motion.p>

                  {matchedProfile.photo_urls?.[0] && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.5, type: "spring" }}
                      className="mb-6"
                    >
                      <img
                        src={matchedProfile.photo_urls[0]}
                        alt={matchedProfile.name}
                        className="w-32 h-32 rounded-full object-cover mx-auto border-4 border-green-400 shadow-lg"
                      />
                    </motion.div>
                  )}
                </>
              )}

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="text-purple-200 mb-6"
              >
                Start a conversation and see where it leads!
              </motion.p>

              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleViewMatches}
                className="px-8 py-3 bg-gradient-to-r from-green-400 to-green-600 text-black font-bold rounded-lg shadow-lg"
              >
                View Matches
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Confetti Effect */}
          {Array.from({ length: 50 }).map((_, i) => (
            <motion.div
              key={i}
              initial={{
                x: "50%",
                y: "50%",
                opacity: 1,
                scale: 1,
              }}
              animate={{
                x: `${50 + (Math.random() - 0.5) * 200}%`,
                y: `${50 + (Math.random() - 0.5) * 200}%`,
                opacity: 0,
                scale: 0,
                rotate: Math.random() * 360,
              }}
              transition={{
                duration: 2.5,
                delay: Math.random() * 0.5,
                ease: "easeOut",
              }}
              className="absolute top-1/2 left-1/2 w-3 h-3 rounded-full"
              style={{
                backgroundColor: ["#10B981", "#34D399", "#FCD34D", "#F59E0B", "#EF4444"][
                  Math.floor(Math.random() * 5)
                ],
              }}
            />
          ))}
        </>
      )}
    </AnimatePresence>
  )
}

