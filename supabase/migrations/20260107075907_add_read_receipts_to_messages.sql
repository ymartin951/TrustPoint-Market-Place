/*
  # Add Read Receipts to Messages

  ## Overview
  This migration adds read receipt functionality to the messages table, enabling "Delivered" and "Seen" status tracking.

  ## Changes Made

  1. New Columns
    - `delivered_at` (timestamptz, nullable) - When recipient's device received the message
    - `seen_at` (timestamptz, nullable) - When recipient viewed the message in the conversation

  2. Performance Indexes
    - Index on (listing_id, created_at) for conversation queries
    - Index on (receiver_user_id, delivered_at) for delivery status queries
    - Index on (receiver_user_id, seen_at) for seen status queries

  3. Database Function
    - `mark_messages_delivered` - Batch update delivered status for all messages up to a specific message ID
    - `mark_messages_seen` - Batch update seen status for all messages up to a specific message ID

  ## Read Receipt Flow

  - SENT: Message created in DB (created_at set)
  - DELIVERED: Recipient loads conversation list or fetches messages (delivered_at set)
  - SEEN: Recipient opens conversation and message is visible (seen_at set)

  ## Security

  - Only recipients can mark their messages as delivered/seen (enforced via RLS)
  - Senders can read receipt fields for messages they sent
  - Updates are idempotent (no duplicate updates)

  ## Important Notes

  - delivered_at and seen_at are nullable (backward compatible)
  - Batch updates minimize database load
  - Indexes ensure efficient receipt queries
*/

-- Add read receipt columns to messages table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'messages' AND column_name = 'delivered_at'
  ) THEN
    ALTER TABLE messages ADD COLUMN delivered_at timestamptz DEFAULT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'messages' AND column_name = 'seen_at'
  ) THEN
    ALTER TABLE messages ADD COLUMN seen_at timestamptz DEFAULT NULL;
  END IF;
END $$;

-- Create performance indexes for read receipts
CREATE INDEX IF NOT EXISTS messages_listing_created_idx
  ON messages(listing_id, created_at DESC);

CREATE INDEX IF NOT EXISTS messages_receiver_delivered_idx
  ON messages(receiver_user_id, delivered_at DESC)
  WHERE delivered_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS messages_receiver_seen_idx
  ON messages(receiver_user_id, seen_at DESC)
  WHERE seen_at IS NOT NULL;

-- Function to batch mark messages as delivered up to a specific message
-- Only the recipient can call this for their messages
CREATE OR REPLACE FUNCTION mark_messages_delivered(
  p_listing_id uuid,
  p_receiver_id uuid,
  p_up_to_message_id uuid
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_updated_count integer;
  v_message_created_at timestamptz;
BEGIN
  -- Verify caller is the receiver
  IF auth.uid() != p_receiver_id THEN
    RAISE EXCEPTION 'Only the message recipient can mark messages as delivered';
  END IF;

  -- Get the created_at timestamp of the target message
  SELECT created_at INTO v_message_created_at
  FROM messages
  WHERE id = p_up_to_message_id
    AND listing_id = p_listing_id
    AND receiver_user_id = p_receiver_id;

  IF v_message_created_at IS NULL THEN
    RETURN 0;
  END IF;

  -- Batch update all undelivered messages up to this timestamp
  UPDATE messages
  SET delivered_at = now()
  WHERE listing_id = p_listing_id
    AND receiver_user_id = p_receiver_id
    AND created_at <= v_message_created_at
    AND delivered_at IS NULL;

  GET DIAGNOSTICS v_updated_count = ROW_COUNT;

  RETURN v_updated_count;
END;
$$;

-- Function to batch mark messages as seen up to a specific message
-- Only the recipient can call this for their messages
CREATE OR REPLACE FUNCTION mark_messages_seen(
  p_listing_id uuid,
  p_receiver_id uuid,
  p_up_to_message_id uuid
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_updated_count integer;
  v_message_created_at timestamptz;
BEGIN
  -- Verify caller is the receiver
  IF auth.uid() != p_receiver_id THEN
    RAISE EXCEPTION 'Only the message recipient can mark messages as seen';
  END IF;

  -- Get the created_at timestamp of the target message
  SELECT created_at INTO v_message_created_at
  FROM messages
  WHERE id = p_up_to_message_id
    AND listing_id = p_listing_id
    AND receiver_user_id = p_receiver_id;

  IF v_message_created_at IS NULL THEN
    RETURN 0;
  END IF;

  -- Batch update all unseen messages up to this timestamp
  -- Also mark as delivered if not already delivered
  UPDATE messages
  SET
    seen_at = now(),
    delivered_at = COALESCE(delivered_at, now())
  WHERE listing_id = p_listing_id
    AND receiver_user_id = p_receiver_id
    AND created_at <= v_message_created_at
    AND seen_at IS NULL;

  GET DIAGNOSTICS v_updated_count = ROW_COUNT;

  RETURN v_updated_count;
END;
$$;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION mark_messages_delivered TO authenticated;
GRANT EXECUTE ON FUNCTION mark_messages_seen TO authenticated;
