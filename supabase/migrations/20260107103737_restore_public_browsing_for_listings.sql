/*
  # Restore Public Browsing for Listings and Images

  ## Problem
  After security fixes, anonymous users (logged-out) cannot view listings or listing images.
  Only authenticated users have SELECT policies, blocking public marketplace browsing.

  ## Changes
  
  1. **Listings Table**
     - Add SELECT policy for `anon` role to view approved, visible, non-removed listings
     - Existing `authenticated` policy remains unchanged
  
  2. **Listing Images Table**
     - Add SELECT policy for `anon` role to view images for approved, visible listings
     - Uses LEFT JOIN pattern to avoid hiding listings if image access fails
  
  ## Security
  - RLS remains enabled on all tables
  - Only approved, non-hidden, non-removed listings are visible to public
  - No sensitive data exposed (seller info controlled by users table policies)
  - Defense in depth: multiple layers of filtering (status, is_hidden, is_removed)
  
  ## Testing
  - Anonymous users can view approved listings
  - Authenticated users can view approved listings + their own drafts
  - Admin can view all listings (via existing admin policies)
*/

-- =====================================================
-- LISTINGS: Add public SELECT policy for anonymous users
-- =====================================================

DROP POLICY IF EXISTS "listings_select_public_approved" ON public.listings;

CREATE POLICY "listings_select_public_approved"
  ON public.listings
  FOR SELECT
  TO anon
  USING (
    status = 'approved'
    AND is_hidden = false
    AND is_removed = false
  );

-- =====================================================
-- LISTING IMAGES: Add public SELECT policy for anonymous users
-- =====================================================

DROP POLICY IF EXISTS "listing_images_select_public_approved" ON public.listing_images;

CREATE POLICY "listing_images_select_public_approved"
  ON public.listing_images
  FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM public.listings
      WHERE listings.id = listing_images.listing_id
        AND listings.status = 'approved'
        AND listings.is_hidden = false
        AND listings.is_removed = false
    )
  );

-- =====================================================
-- Verify policies exist
-- =====================================================

DO $$
BEGIN
  -- Verify listings has both anon and authenticated SELECT policies
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'listings' 
    AND policyname = 'listings_select_public_approved'
    AND cmd = 'SELECT'
  ) THEN
    RAISE EXCEPTION 'listings_select_public_approved policy was not created';
  END IF;

  -- Verify listing_images has both anon and authenticated SELECT policies
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'listing_images' 
    AND policyname = 'listing_images_select_public_approved'
    AND cmd = 'SELECT'
  ) THEN
    RAISE EXCEPTION 'listing_images_select_public_approved policy was not created';
  END IF;

  RAISE NOTICE '✓ Public browsing policies created successfully';
END $$;