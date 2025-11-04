"use client"

import { motion, AnimatePresence } from "framer-motion"
import { Sparkles, Star, Heart } from "lucide-react"

interface CelebrationProps {
  show: boolean
  onComplete: () => void
}

export default function Celebration({ show, onComplete }: CelebrationProps) {
  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center"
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
              className="bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 p-8 rounded-2xl border-2 border-yellow-400 shadow-2xl text-center max-w-md mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Sparkles Animation */}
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
                  <Sparkles className="h-16 w-16 text-yellow-400 fill-yellow-400" />
                </motion.div>

                {/* Stars around */}
                {[0, 1, 2, 3].map((i) => (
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
                      delay: i * 0.5,
                      ease: "easeInOut",
                    }}
                    className="absolute"
                    style={{
                      top: `${50 + 40 * Math.cos((i * Math.PI * 2) / 4)}%`,
                      left: `${50 + 40 * Math.sin((i * Math.PI * 2) / 4)}%`,
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    <Star className="h-6 w-6 text-yellow-400 fill-yellow-400" />
                  </motion.div>
                ))}
              </div>

              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-bold text-white mb-2"
              >
                Perfect Selection!
              </motion.h2>

              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-purple-200 mb-6"
              >
                You've selected all 5 favorites!{" "}
                <Heart className="h-4 w-4 inline fill-red-500 text-red-500" />
              </motion.p>

              <motion.button
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onComplete}
                className="px-6 py-3 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black font-bold rounded-lg shadow-lg"
              >
                Continue
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Confetti Effect */}
          {Array.from({ length: 30 }).map((_, i) => (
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
                duration: 2,
                delay: Math.random() * 0.5,
                ease: "easeOut",
              }}
              className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full"
              style={{
                backgroundColor: ["#FFD700", "#FF6B6B", "#4ECDC4", "#45B7D1", "#FFA07A"][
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

