"use client"

import { motion, useMotionValue, useTransform } from "framer-motion"
import { Profile } from "@/types"
import { CompatibilityScore } from "@/lib/matching/compatibility"
import { getTarotCardForProfile, getTarotCardDescription } from "@/lib/tarot/cards"
import { Sparkles, Heart, X, Star } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface ProfileCardProps {
  profile: Profile
  compatibility: CompatibilityScore
  isOracle?: boolean
  index: number
  onSwipe?: (direction: "left" | "right") => void
  swipeDirection?: "left" | "right" | null
  isDragging?: boolean
}

export default function ProfileCard({
  profile,
  compatibility,
  isOracle = false,
  index,
  onSwipe,
  swipeDirection,
  isDragging = false,
}: ProfileCardProps) {
  const tarotCard = getTarotCardForProfile(profile.id)
  const tarotDescription = getTarotCardDescription(tarotCard)
  const primaryPhoto = profile.photo_urls?.[0]

  const x = useMotionValue(0)
  const rotate = useTransform(x, [-200, 200], [-30, 30])
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0.5, 1, 1, 1, 0.5])

  const handleDragEnd = (event: any, info: any) => {
    const threshold = 100
    if (Math.abs(info.offset.x) > threshold && onSwipe) {
      onSwipe(info.offset.x > 0 ? "right" : "left")
    } else {
      // Spring back to center
      x.set(0)
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, scale: 0.8, y: 50 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        delay: index * 0.1,
        duration: 0.5,
        type: "spring",
        stiffness: 100,
      },
    },
    exit: {
      x: swipeDirection === "left" ? -1000 : swipeDirection === "right" ? 1000 : 0,
      rotate: swipeDirection === "left" ? -30 : swipeDirection === "right" ? 30 : 0,
      opacity: 0,
      transition: {
        duration: 0.3,
      },
    },
  }

  return (
    <motion.div
      className="absolute inset-0 flex items-center justify-center"
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      drag={index === 0 ? "x" : false}
      dragConstraints={{ left: -300, right: 300 }}
      dragElastic={0.3}
      onDragEnd={index === 0 ? handleDragEnd : undefined}
      style={{
        zIndex: 20 - index,
        x: index === 0 ? x : 0,
        rotate: index === 0 ? rotate : 0,
        opacity: index === 0 ? opacity : 1,
        transform: `scale(${1 - index * 0.05}) translateY(${index * 8}px)`,
      }}
    >
      <Card className="w-full max-w-md h-[600px] bg-gradient-to-br from-purple-900/95 via-purple-800/95 to-indigo-900/95 border-purple-500/50 shadow-2xl overflow-hidden">
        {/* Oracle Badge */}
        {isOracle && (
          <div className="absolute top-4 right-4 z-10 bg-gradient-to-r from-yellow-400 to-yellow-600 text-black px-3 py-1 rounded-full flex items-center gap-1 text-sm font-bold shadow-lg">
            <Star className="h-4 w-4 fill-current" />
            Oracle Pick
          </div>
        )}

        {/* Tarot Card Badge */}
        <div className="absolute top-4 left-4 z-10 bg-black/50 backdrop-blur-sm text-purple-200 px-3 py-1 rounded-full text-xs font-semibold border border-purple-400/30">
          <Sparkles className="h-3 w-3 inline mr-1" />
          {tarotCard}
        </div>

        <CardContent className="p-0 h-full flex flex-col">
          {/* Profile Photo */}
          <div className="relative h-[350px] w-full overflow-hidden bg-gradient-to-b from-purple-700 to-purple-900">
            {primaryPhoto ? (
              <img
                src={primaryPhoto}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-600 to-indigo-600">
                <div className="text-6xl font-bold text-white/30">
                  {profile.name.charAt(0).toUpperCase()}
                </div>
              </div>
            )}
            
            {/* Compatibility Score Overlay */}
            <div className="absolute bottom-4 right-4 bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <span className="text-white font-bold text-lg">
                {compatibility.score}%
              </span>
              <span className="text-purple-300 text-xs ml-1">match</span>
            </div>
          </div>

          {/* Profile Info */}
          <div className="flex-1 p-6 flex flex-col gap-3 bg-gradient-to-b from-purple-900 to-purple-950">
            <div>
              <h2 className="text-2xl font-bold text-white mb-1">
                {profile.name}
                {profile.age && (
                  <span className="text-purple-300 font-normal ml-2">{profile.age}</span>
                )}
              </h2>
              {profile.location && (
                <p className="text-purple-300 text-sm">{profile.location}</p>
              )}
            </div>

            {/* Bio */}
            {profile.bio && (
              <p className="text-purple-100 text-sm leading-relaxed line-clamp-3">
                {profile.bio}
              </p>
            )}

            {/* Interests */}
            {profile.interests && profile.interests.length > 0 && (
              <div>
                <p className="text-purple-300 text-xs mb-2 font-semibold">INTERESTS</p>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.slice(0, 5).map((interest, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-purple-800/50 text-purple-200 text-xs rounded-full border border-purple-600/50"
                    >
                      {interest}
                    </span>
                  ))}
                  {profile.interests.length > 5 && (
                    <span className="px-2 py-1 text-purple-400 text-xs">
                      +{profile.interests.length - 5} more
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Tarot Card Description */}
            <div className="mt-auto pt-3 border-t border-purple-700/50">
              <p className="text-purple-400 text-xs italic">
                "{tarotDescription}"
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

