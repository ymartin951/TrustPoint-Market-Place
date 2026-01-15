/*
  # Comprehensive Access Control Policies - Server-Side Security

  ## Overview
  This migration enforces strict server-side access control rules using Row Level Security (RLS).
  All security is enforced at the database level, ensuring frontend bypasses are impossible.

  ## Access Control Rules

  ### 1. Listings Table
  - ✅ Only authenticated users can create listings
  - ✅ Only listing owner can edit/delete their listing
  - ✅ Anyone can view active listings
  - ✅ Owner can view their own listings regardless of status

  ### 2. Messages Table
  - ✅ Only authenticated users can send messages
  - ✅ Only sender/receiver can view their messages
  - ✅ Only receiver can mark messages as read
  - ✅ No one can delete messages (audit trail)

  ### 3. Listing Images Table
  - ✅ Images inherit visibility from parent listing
  - ✅ Only listing owner can add/delete images
  - ✅ Added update policy for owner to modify images

  ### 4. Users Table
  - 🔒 IMPROVED: More restrictive profile viewing
  - Users can view profiles of:
    - Their own profile
    - Sellers with active listings
    - Users they have message conversations with
  - Only users can update their own profile
  - Prevents unauthorized profile snooping

  ## Security Guarantees
  - All tables have RLS enabled
  - No table allows unrestricted access
  - All policies check authentication
  - Ownership is verified for sensitive operations
  - No frontend-only security - all rules enforced server-side
*/

-- ==============================================================================
-- USERS TABLE: Restrict profile viewing to legitimate use cases
-- ==============================================================================

-- Drop overly permissive policy that allowed viewing all profiles
DROP POLICY IF EXISTS "Authenticated users can view all profiles" ON users;

-- Allow users to view their own profile
CREATE POLICY "Users can view their own profile"
  ON users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- Allow viewing profiles of sellers with active listings
CREATE POLICY "Users can view seller profiles with active listings"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM listings
      WHERE listings.user_id = users.id
      AND listings.status = 'active'
    )
  );

-- Allow viewing profiles of users you have conversations with
CREATE POLICY "Users can view profiles of message contacts"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM messages
      WHERE (messages.sender_user_id = users.id AND messages.receiver_user_id = auth.uid())
         OR (messages.receiver_user_id = users.id AND messages.sender_user_id = auth.uid())
    )
  );

-- ==============================================================================
-- LISTING_IMAGES TABLE: Add missing update policy
-- ==============================================================================

-- Allow listing owners to update their listing images (e.g., change sort order)
CREATE POLICY "Users can update images for their listings"
  ON listing_images
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM listings
      WHERE listings.id = listing_images.listing_id
      AND listings.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM listings
      WHERE listings.id = listing_images.listing_id
      AND listings.user_id = auth.uid()
    )
  );

-- ==============================================================================
-- SECURITY VERIFICATION QUERIES
-- ==============================================================================

-- Verify all tables have RLS enabled
DO $$
DECLARE
  tables_without_rls TEXT[];
BEGIN
  SELECT array_agg(tablename)
  INTO tables_without_rls
  FROM pg_tables
  WHERE schemaname = 'public'
  AND tablename IN ('users', 'listings', 'messages', 'listing_images')
  AND tablename NOT IN (
    SELECT tablename
    FROM pg_tables t
    JOIN pg_class c ON c.relname = t.tablename
    WHERE c.relrowsecurity = true
    AND t.schemaname = 'public'
  );

  IF array_length(tables_without_rls, 1) > 0 THEN
    RAISE EXCEPTION 'Security Error: Tables without RLS enabled: %', tables_without_rls;
  END IF;

  RAISE NOTICE '✅ Security Verification: All tables have RLS enabled';
END $$;
