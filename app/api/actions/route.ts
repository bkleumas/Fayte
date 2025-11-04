import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {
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

    const body = await request.json()
    const { profileId, actionType, deckDate } = body

    if (!profileId || !actionType || !deckDate) {
      return NextResponse.json(
        { error: "Missing required fields: profileId, actionType, deckDate" },
        { status: 400 }
      )
    }

    if (actionType !== "like" && actionType !== "pass") {
      return NextResponse.json(
        { error: "Invalid actionType. Must be 'like' or 'pass'" },
        { status: 400 }
      )
    }

    // Check if deck is already completed
    const { data: deck } = await supabase
      .from("daily_decks")
      .select("completed")
      .eq("user_id", user.id)
      .eq("deck_date", deckDate)
      .single()

    if (deck?.completed) {
      return NextResponse.json(
        { error: "This deck has already been completed. No changes allowed." },
        { status: 403 }
      )
    }

    // Insert or update the action
    const { error: actionError } = await supabase.from("user_actions").insert({
      user_id: user.id,
      target_profile_id: profileId,
      action_type: actionType,
      deck_date: deckDate,
    })

    if (actionError) {
      // If it's a duplicate, that's okay - just return success
      if (actionError.code === "23505") {
        return NextResponse.json({ success: true, message: "Action already recorded" })
      }
      return NextResponse.json(
        { error: actionError.message },
        { status: 500 }
      )
    }

    // If this is a like, check if it resulted in a match
    let isMatch = false
    let matchedProfile = null

    if (actionType === "like") {
      // Check if a match was created (the trigger should have created it)
      // Match can be in either order (user1_id or user2_id)
      const { data: matches } = await supabase
        .from("matches")
        .select("*")
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)

      if (matches && matches.length > 0) {
        // Find the match that involves the profile we just liked
        const match = matches.find(
          (m) => m.user1_id === profileId || m.user2_id === profileId
        )

        if (match) {
          isMatch = true
          // Fetch the matched profile
          const { data: profile } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", profileId)
            .single()

          matchedProfile = profile
        }
      }
    }

    return NextResponse.json({
      success: true,
      isMatch,
      matchedProfile,
    })
  } catch (error) {
    console.error("Error saving action:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to save action" },
      { status: 500 }
    )
  }
}

