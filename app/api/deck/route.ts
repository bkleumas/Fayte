import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/utils/supabase/server"
import { cookies } from "next/headers"
import { getOrCreateDailyDeck } from "@/lib/matching/deck-generation"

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

    // Check if user has a profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .single()

    if (!profile) {
      return NextResponse.json(
        { error: "Please complete your profile first" },
        { status: 400 }
      )
    }

    // Get or create daily deck
    const deckResult = await getOrCreateDailyDeck(user.id)

    return NextResponse.json({
      deck: deckResult.deck,
      profiles: deckResult.profiles,
      compatibilityScores: deckResult.compatibilityScores,
    })
  } catch (error) {
    console.error("Error generating deck:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate deck" },
      { status: 500 }
    )
  }
}

