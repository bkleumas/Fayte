import { createClient } from "@/utils/supabase/server"
import { cookies } from "next/headers"
import { Profile, UserPreferences, DailyDeck } from "@/types"
import { calculateCompatibility, shuffleArray, CompatibilityScore } from "./compatibility"

const DECK_SIZE = 20
const ORACLE_COUNT = 3 // Top 3 matches marked as Oracle picks
const DUPLICATE_WINDOW_DAYS = 7

export interface DeckGenerationResult {
  deck: DailyDeck
  profiles: Profile[]
  compatibilityScores: CompatibilityScore[]
}

/**
 * Get or create daily deck for a user
 * Returns existing deck if it exists for today, otherwise generates a new one
 */
export async function getOrCreateDailyDeck(
  userId: string
): Promise<DeckGenerationResult> {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  const today = new Date().toISOString().split("T")[0] // YYYY-MM-DD

  // Check if deck already exists for today
  const { data: existingDeck, error: fetchError } = await supabase
    .from("daily_decks")
    .select("*")
    .eq("user_id", userId)
    .eq("deck_date", today)
    .single()

  if (existingDeck && !fetchError) {
    // Fetch profiles for existing deck
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("*")
      .in("id", existingDeck.profile_ids)

    if (profilesError || !profiles) {
      throw new Error("Failed to fetch profiles for existing deck")
    }

    // Calculate compatibility scores for existing profiles
    const userProfile = await getUserProfile(userId)
    const userPreferences = await getUserPreferences(userId)
    const compatibilityScores = profiles.map((profile) =>
      calculateCompatibility(userProfile, profile, userPreferences)
    )

    return {
      deck: existingDeck as DailyDeck,
      profiles: profiles as Profile[],
      compatibilityScores,
    }
  }

  // Generate new deck
  return await generateDailyDeck(userId, today)
}

/**
 * Generate a new daily deck for a user
 */
async function generateDailyDeck(
  userId: string,
  deckDate: string
): Promise<DeckGenerationResult> {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)

  // Get user's profile and preferences
  const userProfile = await getUserProfile(userId)
  const userPreferences = await getUserPreferences(userId)

  // Get all potential matches (excluding user themselves)
  const { data: allProfiles, error: profilesError } = await supabase
    .from("profiles")
    .select("*")
    .neq("id", userId)
    .not("photo_urls", "is", null) // Must have at least one photo
    .gte("profile_completion_percentage", 50) // At least 50% complete

  if (profilesError || !allProfiles) {
    throw new Error("Failed to fetch potential matches")
  }

  // Filter by preferences
  let filteredProfiles = allProfiles.filter((profile) => {
    // Age filter
    if (userPreferences?.min_age && profile.age && profile.age < userPreferences.min_age) {
      return false
    }
    if (userPreferences?.max_age && profile.age && profile.age > userPreferences.max_age) {
      return false
    }

    // Gender filter
    if (
      userPreferences?.preferred_genders &&
      userPreferences.preferred_genders.length > 0 &&
      profile.gender &&
      !userPreferences.preferred_genders.includes(profile.gender)
    ) {
      return false
    }

    return true
  })

  // Get profiles shown in the last 7 days to prevent duplicates
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - DUPLICATE_WINDOW_DAYS)
  const dateString = sevenDaysAgo.toISOString().split("T")[0]

  const { data: recentDecks } = await supabase
    .from("daily_decks")
    .select("profile_ids")
    .eq("user_id", userId)
    .gte("deck_date", dateString)

  const recentProfileIds = new Set<string>()
  if (recentDecks) {
    recentDecks.forEach((deck) => {
      deck.profile_ids.forEach((id: string) => recentProfileIds.add(id))
    })
  }

  // Filter out recently shown profiles
  filteredProfiles = filteredProfiles.filter(
    (profile) => !recentProfileIds.has(profile.id)
  )

  // Calculate compatibility scores for all filtered profiles
  const scoredProfiles = filteredProfiles.map((profile) => ({
    profile,
    compatibility: calculateCompatibility(userProfile, profile, userPreferences),
  }))

  // Sort by compatibility score (descending)
  scoredProfiles.sort((a, b) => b.compatibility.score - a.compatibility.score)

  // Select top profiles (prioritize higher compatibility)
  const selectedProfiles = scoredProfiles.slice(0, DECK_SIZE)

  // Mark top ORACLE_COUNT as Oracle picks
  const oracleProfileIds = selectedProfiles
    .slice(0, ORACLE_COUNT)
    .map((item) => item.profile.id)

  // Shuffle the deck for randomness
  const shuffledProfiles = shuffleArray(selectedProfiles)

  const profileIds = shuffledProfiles.map((item) => item.profile.id)
  const profiles = shuffledProfiles.map((item) => item.profile)
  const compatibilityScores = shuffledProfiles.map((item) => item.compatibility)

  // Create deck record
  const { data: deck, error: deckError } = await supabase
    .from("daily_decks")
    .insert({
      user_id: userId,
      deck_date: deckDate,
      profile_ids: profileIds,
      oracle_profile_ids: oracleProfileIds,
      completed: false,
    })
    .select()
    .single()

  if (deckError || !deck) {
    throw new Error("Failed to create daily deck")
  }

  return {
    deck: deck as DailyDeck,
    profiles,
    compatibilityScores,
  }
}

/**
 * Get user's profile
 */
async function getUserProfile(userId: string): Promise<Profile> {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single()

  if (error || !profile) {
    throw new Error("User profile not found. Please complete your profile first.")
  }

  return profile as Profile
}

/**
 * Get user's preferences, or return defaults
 */
async function getUserPreferences(userId: string): Promise<UserPreferences | undefined> {
  const cookieStore = await cookies()
  const supabase = createClient(cookieStore)
  const { data: preferences } = await supabase
    .from("user_preferences")
    .select("*")
    .eq("id", userId)
    .single()

  return preferences as UserPreferences | undefined
}

