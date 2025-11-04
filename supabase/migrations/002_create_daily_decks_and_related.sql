-- Create user_preferences table
CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  min_age INTEGER DEFAULT 18,
  max_age INTEGER DEFAULT 100,
  preferred_genders TEXT[] DEFAULT ARRAY[]::TEXT[],
  max_distance INTEGER, -- in miles, null means no limit
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security for user_preferences
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

-- Users can view their own preferences
CREATE POLICY "Users can view own preferences"
  ON user_preferences FOR SELECT
  USING (auth.uid() = id);

-- Users can insert their own preferences
CREATE POLICY "Users can insert own preferences"
  ON user_preferences FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Users can update their own preferences
CREATE POLICY "Users can update own preferences"
  ON user_preferences FOR UPDATE
  USING (auth.uid() = id);

-- Create daily_decks table
CREATE TABLE IF NOT EXISTS daily_decks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  deck_date DATE NOT NULL, -- Date for which this deck is valid (YYYY-MM-DD)
  profile_ids UUID[] NOT NULL, -- Array of profile IDs in the deck
  completed BOOLEAN DEFAULT FALSE,
  oracle_profile_ids UUID[] DEFAULT ARRAY[]::UUID[], -- Special Oracle picks
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, deck_date)
);

-- Enable Row Level Security for daily_decks
ALTER TABLE daily_decks ENABLE ROW LEVEL SECURITY;

-- Users can view their own decks
CREATE POLICY "Users can view own decks"
  ON daily_decks FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own decks (system will do this)
CREATE POLICY "Users can insert own decks"
  ON daily_decks FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own decks
CREATE POLICY "Users can update own decks"
  ON daily_decks FOR UPDATE
  USING (auth.uid() = user_id);

-- Create user_actions table (for tracking likes/passes and duplicate prevention)
CREATE TABLE IF NOT EXISTS user_actions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  target_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('like', 'pass')),
  deck_date DATE, -- Track which deck this action belongs to
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id, target_profile_id, deck_date, action_type)
);

-- Enable Row Level Security for user_actions
ALTER TABLE user_actions ENABLE ROW LEVEL SECURITY;

-- Users can view their own actions
CREATE POLICY "Users can view own actions"
  ON user_actions FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert their own actions
CREATE POLICY "Users can insert own actions"
  ON user_actions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS daily_decks_user_date_idx ON daily_decks(user_id, deck_date);
CREATE INDEX IF NOT EXISTS daily_decks_date_idx ON daily_decks(deck_date);
CREATE INDEX IF NOT EXISTS user_actions_user_idx ON user_actions(user_id);
CREATE INDEX IF NOT EXISTS user_actions_target_idx ON user_actions(target_profile_id);
CREATE INDEX IF NOT EXISTS user_actions_date_idx ON user_actions(deck_date);

-- Create trigger to update updated_at for user_preferences
CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create trigger to update updated_at for daily_decks
CREATE TRIGGER update_daily_decks_updated_at BEFORE UPDATE ON daily_decks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

