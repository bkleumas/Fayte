"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter, useParams } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import { Message, Profile } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Send, User, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { motion } from "framer-motion"

export default function ChatPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const userId = params.userId as string
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [otherUser, setOtherUser] = useState<Profile | null>(null)
  const [messageInput, setMessageInput] = useState("")
  const [realtimeChannel, setRealtimeChannel] = useState<any>(null)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)

  useEffect(() => {
    fetchConversation()
    setupRealtime()

    return () => {
      if (realtimeChannel) {
        const supabase = createClient()
        supabase.removeChannel(realtimeChannel)
      }
    }
  }, [userId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const fetchConversation = async () => {
    try {
      setLoading(true)

      // Get current user
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        setCurrentUserId(user.id)
      }

      // Fetch messages
      const messagesResponse = await fetch(`/api/messages?userId=${userId}`)
      if (!messagesResponse.ok) {
        throw new Error("Failed to fetch messages")
      }
      const messagesData = await messagesResponse.json()
      setMessages(messagesData.messages || [])

      // Fetch other user's profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single()

      setOtherUser(profile)
    } catch (error) {
      console.error("Error fetching conversation:", error)
      toast({
        title: "Error",
        description: "Failed to load conversation",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const setupRealtime = () => {
    const supabase = createClient()

    // Get current user
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return

      // Subscribe to new messages
      const channel = supabase
        .channel(`messages:${userId}`)
        .on(
          "postgres_changes",
          {
            event: "INSERT",
            schema: "public",
            table: "messages",
            filter: `or(sender_id.eq.${user.id},receiver_id.eq.${user.id})`,
          },
          (payload) => {
            const newMessage = payload.new as Message
            // Only add if it's from this conversation
            if (
              (newMessage.sender_id === userId || newMessage.receiver_id === userId) &&
              (newMessage.sender_id === user.id || newMessage.receiver_id === user.id)
            ) {
              setMessages((prev) => {
                // Avoid duplicates
                if (prev.some((m) => m.id === newMessage.id)) {
                  return prev
                }
                return [...prev, newMessage]
              })
            }
          }
        )
        .subscribe()

      setRealtimeChannel(channel)
    })
  }

  const handleSendMessage = async () => {
    if (!messageInput.trim() || sending) return

    const content = messageInput.trim()
    if (content.length > 500) {
      toast({
        title: "Message too long",
        description: "Messages must be 500 characters or less",
        variant: "destructive",
      })
      return
    }

    setSending(true)
    setMessageInput("")

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiverId: userId,
          content,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to send message")
      }

      const data = await response.json()
      // Message will be added via realtime subscription
      // But we can optimistically add it
      setMessages((prev) => [...prev, data.message])
    } catch (error) {
      console.error("Error sending message:", error)
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to send message",
        variant: "destructive",
      })
      setMessageInput(content) // Restore message on error
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  const formatMessageTime = (dateString?: string) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    const now = new Date()
    const isToday = date.toDateString() === now.toDateString()

    if (isToday) {
      return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
    return date.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-purple-800/50 border-purple-500/50">
            <CardContent className="p-6 space-y-4">
              <Skeleton className="h-8 w-1/2 bg-purple-700/50" />
              <Skeleton className="h-32 w-full bg-purple-700/50" />
              <Skeleton className="h-32 w-full bg-purple-700/50" />
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (!otherUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 p-4 py-12">
        <div className="max-w-4xl mx-auto">
          <Card className="bg-purple-800/50 border-purple-500/50 p-12 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">User Not Found</h2>
            <Button
              onClick={() => router.push("/messages")}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              Back to Messages
            </Button>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-700 flex flex-col">
      {/* Header */}
      <div className="bg-purple-800/80 backdrop-blur-sm border-b border-purple-700/50 p-4">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => router.push("/messages")}
            className="text-purple-200 hover:text-white hover:bg-purple-700/50"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="h-10 w-10 rounded-full overflow-hidden bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center">
            {otherUser.photo_urls?.[0] ? (
              <img
                src={otherUser.photo_urls[0]}
                alt={otherUser.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="h-6 w-6 text-white/50" />
            )}
          </div>
          <div>
            <h1 className="text-white font-semibold">{otherUser.name}</h1>
            {otherUser.age && (
              <p className="text-purple-300 text-sm">{otherUser.age}</p>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-purple-300">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((message, index) => {
              const isOwnMessage = currentUserId ? message.sender_id === currentUserId : false
              return (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                      isOwnMessage
                        ? "bg-purple-600 text-white"
                        : "bg-purple-800/50 text-purple-100"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                    <p
                      className={`text-xs mt-1 ${
                        isOwnMessage ? "text-purple-200" : "text-purple-400"
                      }`}
                    >
                      {formatMessageTime(message.created_at)}
                    </p>
                  </div>
                </motion.div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="bg-purple-800/80 backdrop-blur-sm border-t border-purple-700/50 p-4">
        <div className="max-w-4xl mx-auto flex gap-2">
          <Input
            ref={inputRef}
            placeholder="Type a message..."
            className="bg-purple-900/50 border-purple-600 text-white flex-1"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault()
                handleSendMessage()
              }
            }}
            maxLength={500}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!messageInput.trim() || sending}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            {sending ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
        {messageInput.length > 0 && (
          <p className="text-purple-400 text-xs text-center mt-2">
            {messageInput.length}/500 characters
          </p>
        )}
      </div>
    </div>
  )
}

