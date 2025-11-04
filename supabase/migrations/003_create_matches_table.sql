-- Create matches table
CREATE TABLE IF NOT EXISTS matches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user1_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  user2_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  -- Ensure user1_id < user2_id for consistency (avoid duplicate matches)
  CONSTRAINT matches_user_order CHECK (user1_id < user2_id),
  UNIQUE(user1_id, user2_id)
);

-- Enable Row Level Security for matches
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;

-- Users can view matches they're part of
CREATE POLICY "Users can view own matches"
  ON matches FOR SELECT
  USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- System can insert matches (via service role or trigger)
-- Note: This will be handled via API or database function

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS matches_user1_idx ON matches(user1_id);
CREATE INDEX IF NOT EXISTS matches_user2_idx ON matches(user2_id);
CREATE INDEX IF NOT EXISTS matches_created_at_idx ON matches(created_at DESC);

-- Function to detect and create mutual matches
CREATE OR REPLACE FUNCTION detect_mutual_match()
RETURNS TRIGGER AS $$
DECLARE
  existing_match UUID;
  reverse_action_exists BOOLEAN;
BEGIN
  -- Only process 'like' actions
  IF NEW.action_type != 'like' THEN
    RETURN NEW;
  END IF;

  -- Check if the target user has also liked this user
  SELECT EXISTS(
    SELECT 1
    FROM user_actions
    WHERE user_id = NEW.target_profile_id
      AND target_profile_id = NEW.user_id
      AND action_type = 'like'
  ) INTO reverse_action_exists;

  -- If mutual like exists, create or verify match
  IF reverse_action_exists THEN
    -- Ensure we create match with user1_id < user2_id
    INSERT INTO matches (user1_id, user2_id)
    VALUES (
      LEAST(NEW.user_id, NEW.target_profile_id),
      GREATEST(NEW.user_id, NEW.target_profile_id)
    )
    ON CONFLICT (user1_id, user2_id) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically detect matches when a like is created
CREATE TRIGGER detect_match_on_like
  AFTER INSERT ON user_actions
  FOR EACH ROW
  EXECUTE FUNCTION detect_mutual_match();

