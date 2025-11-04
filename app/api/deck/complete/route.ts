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
    const { deckDate } = body

    if (!deckDate) {
      return NextResponse.json(
        { error: "Missing deckDate parameter" },
        { status: 400 }
      )
    }

    // Mark deck as completed
    const { error: updateError } = await supabase
      .from("daily_decks")
      .update({ completed: true })
      .eq("user_id", user.id)
      .eq("deck_date", deckDate)

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error completing deck:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to complete deck" },
      { status: 500 }
    )
  }
}

