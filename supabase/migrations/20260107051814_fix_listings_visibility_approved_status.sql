/*
  # Fix Listings Visibility for Approved Status

  ## Problem
  After the RLS recursion fix, the listings SELECT policy was checking for
  status = 'active', but TrustPoint uses status = 'approved' for publicly
  visible listings (after admin approval workflow was added).

  All 12 listings in the database have status = 'approved', so they were
  not matching the 'active' condition, causing zero listings to appear.

  ## Solution
  Update the SELECT policy to check for BOTH 'approved' and 'active' statuses:
  - 'approved' = Admin approved listings (current standard)
  - 'active' = Legacy status (backward compatibility)

  ## Security
  - Maintains all existing access controls
  - Public/anon users can view approved/active listings (not hidden/removed)
  - Owners can view their own listings (any status)
  - Admins can view all listings
*/

-- Drop the policy created in the RLS recursion fix
DROP POLICY IF EXISTS "listings_view_active_or_own_or_admin" ON public.listings;

-- Create corrected policy that checks for BOTH 'approved' and 'active'
CREATE POLICY "listings_view_approved_or_own_or_admin"
  ON public.listings
  FOR SELECT
  USING (
    -- Public can view approved or active listings (not hidden/removed)
    (
      status IN ('approved', 'active')
      AND COALESCE(is_hidden, false) = false
      AND COALESCE(is_removed, false) = false
    )
    -- OR owners can view their own listings (any status)
    OR auth.uid() = user_id
    -- OR admins can view all listings
    OR public.is_admin()
  );

-- Verify the fix by checking visible listings count
-- SELECT count(*) FROM listings WHERE status IN ('approved', 'active'); -- Should return 12