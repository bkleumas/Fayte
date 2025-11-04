-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  CHECK (sender_id != receiver_id),
  CHECK (char_length(content) <= 500)
);

-- Enable Row Level Security for messages
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Users can view messages they sent or received
CREATE POLICY "Users can view own messages"
  ON messages FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Users can only send messages to their matches
-- This will be enforced at the application level, but we add a policy for safety
CREATE POLICY "Users can send messages to matches"
  ON messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM matches
      WHERE (user1_id = sender_id AND user2_id = receiver_id)
         OR (user1_id = receiver_id AND user2_id = sender_id)
    )
  );

-- Users can update read status of messages they received
CREATE POLICY "Users can update received messages"
  ON messages FOR UPDATE
  USING (auth.uid() = receiver_id)
  WITH CHECK (auth.uid() = receiver_id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS messages_sender_idx ON messages(sender_id);
CREATE INDEX IF NOT EXISTS messages_receiver_idx ON messages(receiver_id);
CREATE INDEX IF NOT EXISTS messages_created_at_idx ON messages(created_at DESC);
-- Composite index for conversation queries
CREATE INDEX IF NOT EXISTS messages_conversation_idx ON messages(
  LEAST(sender_id, receiver_id),
  GREATEST(sender_id, receiver_id),
  created_at DESC
);

-- Function to get conversation participants (for easier querying)
CREATE OR REPLACE FUNCTION get_conversation_participants(user1 UUID, user2 UUID)
RETURNS UUID[] AS $$
BEGIN
  RETURN ARRAY[LEAST(user1, user2), GREATEST(user1, user2)];
END;
$$ LANGUAGE plpgsql IMMUTABLE;

