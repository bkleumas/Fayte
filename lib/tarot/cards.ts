// Major Arcana tarot cards
export const MAJOR_ARCANA = [
  "The Fool",
  "The Magician",
  "The High Priestess",
  "The Empress",
  "The Emperor",
  "The Hierophant",
  "The Lovers",
  "The Chariot",
  "Strength",
  "The Hermit",
  "Wheel of Fortune",
  "Justice",
  "The Hanged Man",
  "Death",
  "Temperance",
  "The Devil",
  "The Tower",
  "The Star",
  "The Moon",
  "The Sun",
  "Judgement",
  "The World",
]

/**
 * Get a tarot card for a profile based on their ID
 * This ensures the same profile always gets the same card
 */
export function getTarotCardForProfile(profileId: string): string {
  // Use profile ID to deterministically assign a card
  // This ensures consistency
  const hash = profileId.split("").reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc)
  }, 0)
  
  const index = Math.abs(hash) % MAJOR_ARCANA.length
  return MAJOR_ARCANA[index]
}

/**
 * Get a short description for a tarot card
 */
export function getTarotCardDescription(cardName: string): string {
  const descriptions: Record<string, string> = {
    "The Fool": "New beginnings, spontaneity, free spirit",
    "The Magician": "Manifestation, resourcefulness, power",
    "The High Priestess": "Intuition, inner voice, divine feminine",
    "The Empress": "Femininity, beauty, nature, abundance",
    "The Emperor": "Authority, structure, control, fatherhood",
    "The Hierophant": "Spiritual wisdom, religious beliefs, conformity",
    "The Lovers": "Love, harmony, relationships, values alignment",
    "The Chariot": "Control, willpower, success, determination",
    "Strength": "Strength, courage, persuasion, influence",
    "The Hermit": "Soul searching, introspection, guidance",
    "Wheel of Fortune": "Good luck, karma, destiny, a turning point",
    "Justice": "Justice, fairness, truth, cause and effect",
    "The Hanged Man": "Pause, surrender, letting go, new perspectives",
    "Death": "Endings, change, transformation, transition",
    "Temperance": "Balance, moderation, patience, purpose",
    "The Devil": "Shadow self, attachment, addiction, restriction",
    "The Tower": "Sudden change, upheaval, chaos, revelation",
    "The Star": "Hope, faith, purpose, renewal, spirituality",
    "The Moon": "Illusion, fear, anxiety, subconscious, intuition",
    "The Sun": "Positivity, fun, warmth, success, vitality",
    "Judgement": "Reflection, evaluation, judgment, rebirth",
    "The World": "Completion, accomplishment, fulfillment, travel",
  }
  
  return descriptions[cardName] || "Mystery and destiny"
}

