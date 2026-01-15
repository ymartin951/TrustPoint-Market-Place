/*
  # Add Last Seen Status to Users

  ## Overview
  This migration adds last-seen tracking to the users table, enabling "Online" and "Last seen" status display.

  ## Changes Made

  1. New Column
    - `last_seen_at` (timestamptz, nullable) - When user was last active in the app

  2. Database Function
    - `update_my_last_seen` - Allows users to update their own last_seen_at timestamp

  ## Online/Last-Seen Flow

  - ONLINE: User has active presence (realtime connection) - no DB write needed
  - LAST SEEN: Persisted timestamp updated on disconnect, logout, or periodic heartbeat

  ## Security

  - Users can only update their own last_seen_at
  - Only conversation participants can view each other's last_seen_at
  - No global user presence lookup allowed

  ## Privacy

  - last_seen_at is nullable (users can opt out by not updating)
  - Only shown to users who share conversations
  - Exact timestamps not exposed in UI (relative time like "Last seen today")

  ## Performance

  - Updates debounced (max once per 60 seconds)
  - No self-referencing RLS to avoid recursion
  - Lightweight timestamp update only
*/

-- Add last_seen_at column to users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'last_seen_at'
  ) THEN
    ALTER TABLE users ADD COLUMN last_seen_at timestamptz DEFAULT NULL;
  END IF;
END $$;

-- Create index for efficient last_seen queries
CREATE INDEX IF NOT EXISTS users_last_seen_idx
  ON users(last_seen_at DESC)
  WHERE last_seen_at IS NOT NULL;

-- Function to update user's own last_seen_at timestamp
-- Only the user themselves can update their last_seen
CREATE OR REPLACE FUNCTION update_my_last_seen()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update only if caller is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Update the user's last_seen_at timestamp
  UPDATE users
  SET last_seen_at = now()
  WHERE id = auth.uid();
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_my_last_seen TO authenticated;

-- Function to get last_seen_at for conversation participants only
-- This function checks if the current user shares any conversation with the target user
CREATE OR REPLACE FUNCTION get_participant_last_seen(p_user_id uuid)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_last_seen timestamptz;
  v_is_participant boolean;
BEGIN
  -- Check if current user is authenticated
  IF auth.uid() IS NULL THEN
    RETURN NULL;
  END IF;

  -- Allow users to see their own last_seen
  IF auth.uid() = p_user_id THEN
    SELECT last_seen_at INTO v_last_seen
    FROM users
    WHERE id = p_user_id;
    RETURN v_last_seen;
  END IF;

  -- Check if current user shares any conversation with target user
  SELECT EXISTS(
    SELECT 1 FROM messages
    WHERE (sender_user_id = auth.uid() AND receiver_user_id = p_user_id)
       OR (sender_user_id = p_user_id AND receiver_user_id = auth.uid())
    LIMIT 1
  ) INTO v_is_participant;

  -- If they share a conversation, return last_seen
  IF v_is_participant THEN
    SELECT last_seen_at INTO v_last_seen
    FROM users
    WHERE id = p_user_id;
    RETURN v_last_seen;
  END IF;

  -- Otherwise, no access
  RETURN NULL;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION get_participant_last_seen TO authenticated;
