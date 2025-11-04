export interface User {
  id: string
  email?: string
  created_at?: string
}

export interface Profile {
  id: string
  name: string
  age?: number
  gender?: string
  bio?: string
  interests?: string[]
  occupation?: string
  education?: string
  location?: string
  photo_urls?: string[]
  profile_completion_percentage?: number
  created_at?: string
  updated_at?: string
}

export interface UserPreferences {
  id: string
  min_age?: number
  max_age?: number
  preferred_genders?: string[]
  max_distance?: number
  created_at?: string
  updated_at?: string
}

export interface DailyDeck {
  id: string
  user_id: string
  deck_date: string // ISO date string (YYYY-MM-DD)
  profile_ids: string[]
  completed: boolean
  oracle_profile_ids?: string[]
  created_at?: string
  updated_at?: string
}

export interface UserAction {
  id: string
  user_id: string
  target_profile_id: string
  action_type: "like" | "pass"
  deck_date?: string
  created_at?: string
}

export interface Match {
  id: string
  user1_id: string
  user2_id: string
  created_at?: string
  // Populated when fetching with profile data
  matched_profile?: Profile
}

export interface Message {
  id: string
  sender_id: string
  receiver_id: string
  content: string
  read: boolean
  created_at?: string
  // Populated when fetching with profile data
  sender_profile?: Profile
  receiver_profile?: Profile
}

export interface Conversation {
  match: Match
  matched_profile: Profile
  last_message?: Message
  unread_count: number
}

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile
        Insert: Omit<Profile, "id" | "created_at" | "updated_at">
        Update: Partial<Omit<Profile, "id" | "created_at" | "updated_at">>
      }
      user_preferences: {
        Row: UserPreferences
        Insert: Omit<UserPreferences, "id" | "created_at" | "updated_at">
        Update: Partial<Omit<UserPreferences, "id" | "created_at" | "updated_at">>
      }
      daily_decks: {
        Row: DailyDeck
        Insert: Omit<DailyDeck, "id" | "created_at" | "updated_at">
        Update: Partial<Omit<DailyDeck, "id" | "created_at" | "updated_at">>
      }
      user_actions: {
        Row: UserAction
        Insert: Omit<UserAction, "id" | "created_at">
        Update: Partial<Omit<UserAction, "id" | "created_at">>
      }
    }
  }
}
