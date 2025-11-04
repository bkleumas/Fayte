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

    // Fetch user's profile
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single()

    if (profileError) {
      return NextResponse.json(
        { error: profileError.message },
        { status: 500 }
      )
    }

    if (!profile) {
      return NextResponse.json(
        { error: "Profile not found" },
        { status: 404 }
      )
    }

    return NextResponse.json({ profile })
  } catch (error) {
    console.error("Error fetching profile:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch profile" },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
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
    const {
      name,
      age,
      gender,
      bio,
      interests,
      occupation,
      education,
      location,
      photo_urls,
    } = body

    // Calculate completion percentage
    const completionPercentage = calculateCompletionPercentage({
      name,
      age,
      gender,
      bio,
      interests,
      photo_urls,
      occupation,
      education,
      location,
    })

    // Update profile
    const { data: profile, error: updateError } = await supabase
      .from("profiles")
      .update({
        name,
        age,
        gender,
        bio,
        interests,
        occupation,
        education,
        location,
        photo_urls,
        profile_completion_percentage: completionPercentage,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id)
      .select()
      .single()

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ profile })
  } catch (error) {
    console.error("Error updating profile:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update profile" },
      { status: 500 }
    )
  }
}

function calculateCompletionPercentage(profile: any): number {
  let completed = 0
  let total = 9 // Total number of fields

  if (profile.name) completed++
  if (profile.age) completed++
  if (profile.gender) completed++
  if (profile.bio && profile.bio.length > 50) completed++
  if (profile.interests && profile.interests.length > 0) completed++
  if (profile.photo_urls && profile.photo_urls.length > 0) completed++
  if (profile.occupation) completed++
  if (profile.education) completed++
  if (profile.location) completed++

  return Math.round((completed / total) * 100)
}

