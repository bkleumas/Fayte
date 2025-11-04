"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { Clock } from "lucide-react"

interface CountdownTimerProps {
  targetDate: Date
}

export default function CountdownTimer({ targetDate }: CountdownTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState({
    hours: 0,
    minutes: 0,
    seconds: 0,
  })
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    const calculateTimeRemaining = () => {
      const now = new Date()
      const difference = targetDate.getTime() - now.getTime()

      if (difference <= 0) {
        setIsExpired(true)
        setTimeRemaining({ hours: 0, minutes: 0, seconds: 0 })
        return
      }

      const hours = Math.floor(difference / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      setTimeRemaining({ hours, minutes, seconds })
      setIsExpired(false)
    }

    calculateTimeRemaining()
    const interval = setInterval(calculateTimeRemaining, 1000)

    return () => clearInterval(interval)
  }, [targetDate])

  if (isExpired) {
    return (
      <div className="text-center py-4">
        <p className="text-purple-200 text-lg font-semibold">
          Your new deck is ready! ✨
        </p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-purple-800/50 backdrop-blur-sm rounded-lg p-4 border border-purple-500/30"
    >
      <div className="flex items-center justify-center gap-2 mb-2">
        <Clock className="h-5 w-5 text-purple-300" />
        <span className="text-purple-200 text-sm font-semibold">
          Next deck in:
        </span>
      </div>
      <div className="flex items-center justify-center gap-4">
        <div className="text-center">
          <motion.div
            key={timeRemaining.hours}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-2xl font-bold text-white"
          >
            {String(timeRemaining.hours).padStart(2, "0")}
          </motion.div>
          <div className="text-xs text-purple-300">hours</div>
        </div>
        <div className="text-white text-xl">:</div>
        <div className="text-center">
          <motion.div
            key={timeRemaining.minutes}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-2xl font-bold text-white"
          >
            {String(timeRemaining.minutes).padStart(2, "0")}
          </motion.div>
          <div className="text-xs text-purple-300">minutes</div>
        </div>
        <div className="text-white text-xl">:</div>
        <div className="text-center">
          <motion.div
            key={timeRemaining.seconds}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-2xl font-bold text-white"
          >
            {String(timeRemaining.seconds).padStart(2, "0")}
          </motion.div>
          <div className="text-xs text-purple-300">seconds</div>
        </div>
      </div>
    </motion.div>
  )
}

