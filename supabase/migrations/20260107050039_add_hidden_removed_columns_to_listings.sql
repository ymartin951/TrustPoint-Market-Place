/*
  # Add Hidden and Removed Flags to Listings

  1. Changes
    - Add `is_hidden` (boolean) - Admin can hide listing temporarily
    - Add `is_removed` (boolean) - Admin can permanently remove listing
    - Add `hidden_reason` (text, nullable) - Why the listing was hidden/removed

  2. Updates
    - Update RLS policy to exclude hidden/removed listings from public view
    - Allow owners and admins to still view hidden/removed listings
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'is_hidden'
  ) THEN
    ALTER TABLE listings ADD COLUMN is_hidden boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'is_removed'
  ) THEN
    ALTER TABLE listings ADD COLUMN is_removed boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'hidden_reason'
  ) THEN
    ALTER TABLE listings ADD COLUMN hidden_reason text;
  END IF;
END $$;

DROP POLICY IF EXISTS "Anyone can view active listings" ON listings;

CREATE POLICY "Anyone can view active visible listings"
  ON listings
  FOR SELECT
  USING (
    (status = 'active' AND is_hidden = false AND is_removed = false)
    OR auth.uid() = user_id
    OR EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );