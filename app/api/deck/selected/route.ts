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

    const { searchParams } = new URL(request.url)
    const deckDate = searchParams.get("deckDate")

    if (!deckDate) {
      return NextResponse.json(
        { error: "Missing deckDate parameter" },
        { status: 400 }
      )
    }

    // Get all liked profiles for this deck
    const { data: actions, error: actionsError } = await supabase
      .from("user_actions")
      .select("target_profile_id")
      .eq("user_id", user.id)
      .eq("deck_date", deckDate)
      .eq("action_type", "like")

    if (actionsError) {
      return NextResponse.json(
        { error: actionsError.message },
        { status: 500 }
      )
    }

    if (!actions || actions.length === 0) {
      return NextResponse.json({ profiles: [] })
    }

    const profileIds = actions.map((action) => action.target_profile_id)

    // Fetch profile details
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("*")
      .in("id", profileIds)

    if (profilesError) {
      return NextResponse.json(
        { error: profilesError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ profiles: profiles || [] })
  } catch (error) {
    console.error("Error fetching selected profiles:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch selected profiles" },
      { status: 500 }
    )
  }
}

