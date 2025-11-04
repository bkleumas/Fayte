import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { cookies } from "next/headers"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createClient(cookieStore)

    // Get authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Get all matches
    const { data: matches, error: matchesError } = await supabase
      .from("matches")
      .select("*")
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .order("created_at", { ascending: false })

    if (matchesError) {
      return NextResponse.json(
        { error: matchesError.message },
        { status: 500 }
      )
    }

    if (!matches || matches.length === 0) {
      return NextResponse.json({ conversations: [] })
    }

    // Get matched user IDs
    const matchedUserIds = matches.map((match) => {
      return match.user1_id === user.id ? match.user2_id : match.user1_id
    })

    // Fetch profiles of matched users
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("*")
      .in("id", matchedUserIds)

    if (profilesError) {
      return NextResponse.json(
        { error: profilesError.message },
        { status: 500 }
      )
    }

    // Get last message and unread count for each conversation
    const conversations = await Promise.all(
      matches.map(async (match) => {
        const otherUserId = match.user1_id === user.id ? match.user2_id : match.user1_id
        const matchedProfile = profiles?.find((p) => p.id === otherUserId)

        // Get last message
        const { data: lastMessages } = await supabase
          .from("messages")
          .select("*")
          .or(
            `and(sender_id.eq.${user.id},receiver_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},receiver_id.eq.${user.id})`
          )
          .order("created_at", { ascending: false })
          .limit(1)
          .single()

        // Get unread count
        const { count: unreadCount } = await supabase
          .from("messages")
          .select("*", { count: "exact", head: true })
          .eq("sender_id", otherUserId)
          .eq("receiver_id", user.id)
          .eq("read", false)

        return {
          match,
          matched_profile: matchedProfile || null,
          last_message: lastMessages || null,
          unread_count: unreadCount || 0,
        }
      })
    )

    // Sort by last message time or match creation time
    conversations.sort((a, b) => {
      const aTime = a.last_message?.created_at || a.match.created_at || ""
      const bTime = b.last_message?.created_at || b.match.created_at || ""
      return bTime.localeCompare(aTime)
    })

    return NextResponse.json({ conversations })
  } catch (error) {
    console.error("Error fetching conversations:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch conversations" },
      { status: 500 }
    )
  }
}

