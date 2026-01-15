/*
  # Fix Listing Images RLS Policy for Approved Status

  ## Overview
  Updates the listing_images RLS policy to allow public viewing of images
  for listings with status 'approved', 'active', or 'sold'.

  ## Changes
  - Drop old "Anyone can view images for active listings" policy
  - Create new policy allowing images for approved/active/sold listings
  - Matches the listings table RLS policy

  ## Security
  - Public users can view images for publicly visible listings
  - Users can always view images for their own listings
  - Admins can view all images
*/

-- Drop old restrictive policy
DROP POLICY IF EXISTS "Anyone can view images for active listings" ON listing_images;

-- Create new policy matching listings visibility
CREATE POLICY "Anyone can view images for visible listings"
  ON listing_images
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM listings
      WHERE listings.id = listing_images.listing_id
      AND (
        listings.status IN ('approved', 'active', 'sold')
        OR auth.uid() = listings.user_id
        OR (
          SELECT EXISTS (
            SELECT 1 FROM users
            WHERE users.id = auth.uid()
            AND users.role = 'admin'
            AND users.is_disabled = false
          )
        )
      )
    )
  );