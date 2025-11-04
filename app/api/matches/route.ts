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

    // Get all matches where user is either user1 or user2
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
      return NextResponse.json({ matches: [] })
    }

    // Get the profile IDs of matched users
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

    // Combine matches with profile data
    const matchesWithProfiles = matches.map((match) => {
      const matchedUserId = match.user1_id === user.id ? match.user2_id : match.user1_id
      const matchedProfile = profiles?.find((profile) => profile.id === matchedUserId)

      return {
        ...match,
        matched_profile: matchedProfile || null,
      }
    })

    return NextResponse.json({ matches: matchesWithProfiles })
  } catch (error) {
    console.error("Error fetching matches:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch matches" },
      { status: 500 }
    )
  }
}

