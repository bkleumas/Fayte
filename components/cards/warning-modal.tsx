"use client"

import { motion, AnimatePresence } from "framer-motion"
import { AlertTriangle, X } from "lucide-react"
import { Button } from "@/components/ui/button"

interface WarningModalProps {
  show: boolean
  likesCount: number
  onConfirm: () => void
  onCancel: () => void
}

export default function WarningModal({
  show,
  likesCount,
  onConfirm,
  onCancel,
}: WarningModalProps) {
  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
            onClick={onCancel}
          >
            {/* Modal */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900 p-6 rounded-2xl border-2 border-red-500/50 shadow-2xl max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="p-3 bg-red-500/20 rounded-full">
                  <AlertTriangle className="h-6 w-6 text-red-400" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">
                    Incomplete Selection
                  </h3>
                  <p className="text-purple-200 text-sm">
                    You've only selected {likesCount} {likesCount === 1 ? "like" : "likes"}.
                    You need to select exactly 5 likes to complete your daily reading.
                  </p>
                  <p className="text-purple-300 text-xs mt-2">
                    Please continue viewing cards until you've selected 5 favorites.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 justify-end">
                <Button
                  variant="outline"
                  onClick={onCancel}
                  className="border-purple-500 text-purple-200 hover:bg-purple-800"
                >
                  Continue Browsing
                </Button>
                <Button
                  onClick={onConfirm}
                  className="bg-purple-600 hover:bg-purple-700 text-white"
                >
                  I Understand
                </Button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

