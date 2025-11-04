import { Profile, UserPreferences } from "@/types"

export interface CompatibilityScore {
  profileId: string
  score: number
  breakdown: {
    interests: number
    age: number
    location: number
  }
}

/**
 * Calculate compatibility score between two profiles
 * Returns a score from 0-100
 */
export function calculateCompatibility(
  userProfile: Profile,
  targetProfile: Profile,
  preferences?: UserPreferences
): CompatibilityScore {
  const breakdown = {
    interests: calculateInterestsScore(userProfile.interests || [], targetProfile.interests || []),
    age: calculateAgeScore(userProfile.age, targetProfile.age, preferences),
    location: calculateLocationScore(userProfile.location, targetProfile.location, preferences),
  }

  // Weighted scoring: interests 50%, age 30%, location 20%
  const totalScore = Math.round(
    breakdown.interests * 0.5 + breakdown.age * 0.3 + breakdown.location * 0.2
  )

  return {
    profileId: targetProfile.id,
    score: Math.min(100, Math.max(0, totalScore)),
    breakdown,
  }
}

/**
 * Calculate compatibility based on shared interests
 * Returns 0-100
 */
function calculateInterestsScore(
  userInterests: string[],
  targetInterests: string[]
): number {
  if (userInterests.length === 0 || targetInterests.length === 0) {
    return 50 // Neutral score if no interests
  }

  const sharedInterests = userInterests.filter((interest) =>
    targetInterests.includes(interest)
  )

  // Calculate percentage of shared interests
  const maxPossibleMatches = Math.max(userInterests.length, targetInterests.length)
  const matchPercentage = sharedInterests.length / maxPossibleMatches

  // Scale to 0-100, with bonus for multiple matches
  return Math.min(100, Math.round(matchPercentage * 100 + sharedInterests.length * 5))
}

/**
 * Calculate compatibility based on age
 * Returns 0-100
 */
function calculateAgeScore(
  userAge?: number,
  targetAge?: number,
  preferences?: UserPreferences
): number {
  if (!userAge || !targetAge) {
    return 50 // Neutral if age not provided
  }

  const ageDiff = Math.abs(userAge - targetAge)

  // Check if within preferred age range
  const minAge = preferences?.min_age || 18
  const maxAge = preferences?.max_age || 100

  if (targetAge < minAge || targetAge > maxAge) {
    return 20 // Low score if outside preferred range
  }

  // Age difference scoring
  if (ageDiff === 0) return 100
  if (ageDiff <= 2) return 90
  if (ageDiff <= 5) return 75
  if (ageDiff <= 10) return 60
  if (ageDiff <= 15) return 40
  return 20
}

/**
 * Calculate compatibility based on location
 * Returns 0-100
 */
function calculateLocationScore(
  userLocation?: string,
  targetLocation?: string,
  preferences?: UserPreferences
): number {
  if (!userLocation || !targetLocation) {
    return 50 // Neutral if location not provided
  }

  // Simple string matching for now
  // In production, you'd use geolocation and distance calculation
  const userLocLower = userLocation.toLowerCase()
  const targetLocLower = targetLocation.toLowerCase()

  // Exact match
  if (userLocLower === targetLocLower) {
    return 100
  }

  // Same city/state
  const userParts = userLocLower.split(/[,;]/).map((s) => s.trim())
  const targetParts = targetLocLower.split(/[,;]/).map((s) => s.trim())

  const hasCommonPart = userParts.some((part) => targetParts.includes(part))

  if (hasCommonPart) {
    return 70
  }

  // Different locations
  return 30
}

/**
 * Shuffle array using Fisher-Yates algorithm
 */
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

