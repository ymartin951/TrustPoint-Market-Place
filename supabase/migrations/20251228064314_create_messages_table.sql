/*
  # Create messages table

  1. New Tables
    - `messages`
      - `id` (uuid, primary key)
      - `listing_id` (uuid, foreign key to listings)
      - `sender_user_id` (uuid, foreign key to users)
      - `receiver_user_id` (uuid, foreign key to users)
      - `body` (text)
      - `read` (boolean, default false)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `messages` table
    - Users can only see messages where they are sender or receiver
    - Only sender and receiver can view/modify messages
    
  3. Indexes
    - Index on (sender_user_id, created_at) for sent messages
    - Index on (receiver_user_id, created_at) for inbox
    - Index on listing_id for conversation threading
*/

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  sender_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body text NOT NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT different_users CHECK (sender_user_id != receiver_user_id)
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view messages where they are sender or receiver"
  ON messages
  FOR SELECT
  TO authenticated
  USING (auth.uid() = sender_user_id OR auth.uid() = receiver_user_id);

CREATE POLICY "Users can create messages"
  ON messages
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = sender_user_id);

CREATE POLICY "Users can update messages they received"
  ON messages
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = receiver_user_id)
  WITH CHECK (auth.uid() = receiver_user_id);

CREATE INDEX IF NOT EXISTS messages_sender_created_idx ON messages(sender_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS messages_receiver_created_idx ON messages(receiver_user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS messages_listing_id_idx ON messages(listing_id);
CREATE INDEX IF NOT EXISTS messages_conversation_idx ON messages(listing_id, sender_user_id, receiver_user_id);
