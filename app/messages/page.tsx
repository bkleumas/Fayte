"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Conversation, Message } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { MessageCircle, Search, ArrowLeft, User } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { motion } from "framer-motion"

export default function MessagesPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)

  useEffect(() => {
    fetchConversations()
  }, [])

  const fetchConversations = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/conversations")

      if (!response.ok) {
        throw new Error("Failed to fetch conversations")
      }

      const data = await response.json()
      setConversations(data.conversations || [])
    } catch (error) {
      console.error("Error fetching conversations:", error)
      toast({
        title: "Error",
        description: "Failed to load conversations",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const formatMessageTime = (dateString?: string) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffMinutes = Math.floor(diffTime / (1000 * 60))
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60))
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))

    if (diffMinutes < 1) return "Just now"
    if (diffMinutes < 60) return `${diffMinutes}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  const filteredConversations = conversations.filter((conv) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      conv.matched_profile?.name?.toLowerCase().includes(query) ||
      conv.last_message?.content?.toLowerCase().includes(query)
    )
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="bg-purple-800/50 border-purple-500/50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-full bg-purple-700/50" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/3 bg-purple-700/50" />
                      <Skeleton className="h-4 w-2/3 bg-purple-700/50" />
                    </div>
                  </div>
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
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="outline"
              onClick={() => router.push("/matches")}
              className="border-purple-500 text-purple-200 hover:bg-purple-800"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <MessageCircle className="h-8 w-8 text-purple-300" />
              <h1 className="text-4xl font-bold text-white">Messages</h1>
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-purple-400" />
            <Input
              placeholder="Search conversations..."
              className="bg-purple-800/50 border-purple-600 text-white pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </motion.div>

        {/* Conversations List */}
        {filteredConversations.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Card className="bg-purple-800/50 border-purple-500/50 p-12 max-w-md mx-auto">
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-purple-700/50 rounded-full">
                  <MessageCircle className="h-12 w-12 text-purple-300" />
                </div>
                <h2 className="text-2xl font-bold text-white">
                  {searchQuery ? "No conversations found" : "No Messages Yet"}
                </h2>
                <p className="text-purple-200 text-center">
                  {searchQuery
                    ? "Try a different search term"
                    : "Start a conversation with your matches!"}
                </p>
                {!searchQuery && (
                  <Button
                    onClick={() => router.push("/matches")}
                    className="bg-purple-600 hover:bg-purple-700 text-white mt-4"
                  >
                    View Matches
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {filteredConversations.map((conversation, index) => (
              <motion.div
                key={conversation.match.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  className={`bg-purple-800/50 border-purple-500/50 cursor-pointer hover:bg-purple-800/70 transition-colors ${
                    conversation.unread_count > 0 ? "border-purple-400" : ""
                  }`}
                  onClick={() => router.push(`/messages/${conversation.matched_profile?.id}`)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      {/* Profile Photo */}
                      <div className="relative">
                        <div className="h-14 w-14 rounded-full overflow-hidden bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
                          {conversation.matched_profile?.photo_urls?.[0] ? (
                            <img
                              src={conversation.matched_profile.photo_urls[0]}
                              alt={conversation.matched_profile.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="h-8 w-8 text-white/50" />
                          )}
                        </div>
                        {conversation.unread_count > 0 && (
                          <div className="absolute -top-1 -right-1 h-5 w-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-purple-900">
                            <span className="text-white text-xs font-bold">
                              {conversation.unread_count > 9 ? "9+" : conversation.unread_count}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Conversation Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="text-white font-semibold truncate">
                            {conversation.matched_profile?.name || "Unknown"}
                          </h3>
                          {conversation.last_message && (
                            <span className="text-purple-400 text-xs whitespace-nowrap ml-2">
                              {formatMessageTime(conversation.last_message.created_at)}
                            </span>
                          )}
                        </div>
                        <p
                          className={`text-sm truncate ${
                            conversation.unread_count > 0
                              ? "text-white font-medium"
                              : "text-purple-300"
                          }`}
                        >
                          {conversation.last_message
                            ? conversation.last_message.content
                            : "No messages yet"}
                        </p>
                      </div>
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

