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

    // Count likes for this deck
    const { count: likeCount, error: likeError } = await supabase
      .from("user_actions")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("deck_date", deckDate)
      .eq("action_type", "like")

    if (likeError) {
      return NextResponse.json(
        { error: likeError.message },
        { status: 500 }
      )
    }

    // Count total actions (cards viewed)
    const { count: totalActions, error: totalError } = await supabase
      .from("user_actions")
      .select("*", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("deck_date", deckDate)

    if (totalError) {
      return NextResponse.json(
        { error: totalError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      likes: likeCount || 0,
      totalActions: totalActions || 0,
    })
  } catch (error) {
    console.error("Error counting actions:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to count actions" },
      { status: 500 }
    )
  }
}

