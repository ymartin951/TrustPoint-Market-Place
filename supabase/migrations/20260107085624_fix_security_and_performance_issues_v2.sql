/*
  # Fix Critical Security and Performance Issues
  
  ## Summary
  This migration addresses critical security and performance issues identified by Supabase advisor:
  
  ## Changes Made
  
  ### 1. Performance - Add Missing Foreign Key Indexes
  - listing_reports.listing_owner_id
  - reports.closed_by_admin_id
  - seller_verification_applications.reviewed_by
  - support_tickets.listing_id
  
  ### 2. Performance - Optimize RLS Policies (Auth Initialization)
  Replace `auth.uid()` with `(select auth.uid())` in 40+ policies to prevent re-evaluation
  per row and improve query performance at scale.
  
  ### 3. Critical Security - Fix "Always True" RLS Policies
  - listing_reports: Add authentication check to prevent abuse
  - support_tickets: Add authentication check to prevent spam
  
  ### 4. Cleanup - Remove Duplicate Indexes
  - Drop idx_listings_category (keep listings_category_idx)
  - Drop idx_listings_status (keep listings_status_idx)
  
  ### 5. Security - Fix Function Search Paths
  Set explicit search_path on all functions to prevent security issues
  
  ### 6. Cleanup - Consolidate Redundant Policies
  Remove duplicate permissive policies that cause confusion
  
  ## Impact
  - Improved query performance for all RLS-protected queries
  - Better index utilization for foreign key joins
  - Enhanced security by preventing anonymous abuse
  - Cleaner policy structure
*/

-- =====================================================
-- SECTION 1: Add Missing Foreign Key Indexes
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_listing_reports_listing_owner_id 
  ON listing_reports(listing_owner_id);

CREATE INDEX IF NOT EXISTS idx_reports_closed_by_admin_id 
  ON reports(closed_by_admin_id);

CREATE INDEX IF NOT EXISTS idx_seller_verifications_reviewed_by 
  ON seller_verification_applications(reviewed_by);

CREATE INDEX IF NOT EXISTS idx_support_tickets_listing_id_fk 
  ON support_tickets(listing_id);

-- =====================================================
-- SECTION 2: Remove Duplicate Indexes
-- =====================================================

DROP INDEX IF EXISTS idx_listings_category;
DROP INDEX IF EXISTS idx_listings_status;

-- =====================================================
-- SECTION 3: Fix Critical Security - "Always True" Policies
-- =====================================================

-- Fix listing_reports: require authentication
DROP POLICY IF EXISTS "Anyone can create listing reports" ON listing_reports;

CREATE POLICY "Authenticated users can create listing reports"
  ON listing_reports
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) IS NOT NULL);

-- Fix support_tickets: require authentication  
DROP POLICY IF EXISTS "Anyone can create support tickets" ON support_tickets;

CREATE POLICY "Authenticated users can create support tickets"
  ON support_tickets
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) IS NOT NULL);

-- =====================================================
-- SECTION 4: Optimize RLS Policies - Auth Initialization
-- =====================================================

-- notifications table
DROP POLICY IF EXISTS "Users can read own notifications" ON notifications;
CREATE POLICY "Users can read own notifications"
  ON notifications FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update own notifications" ON notifications;
CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "notifications_view_admin" ON notifications;
CREATE POLICY "notifications_view_admin"
  ON notifications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE users.id = (select auth.uid()) 
      AND users.role = 'admin'
    )
  );

-- users table
DROP POLICY IF EXISTS "Anyone can create a user account" ON users;
CREATE POLICY "Anyone can create a user account"
  ON users FOR INSERT
  TO public
  WITH CHECK ((select auth.uid()) IS NOT NULL);

DROP POLICY IF EXISTS "Users can view their own profile" ON users;
CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT
  TO authenticated
  USING (id = (select auth.uid()));

DROP POLICY IF EXISTS "users_select_own_or_admin" ON users;
CREATE POLICY "users_select_own_or_admin"
  ON users FOR SELECT
  TO authenticated
  USING (
    id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users u 
      WHERE u.id = (select auth.uid()) 
      AND u.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Users can view message contacts" ON users;
CREATE POLICY "Users can view message contacts"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM messages m 
      WHERE (m.sender_user_id = (select auth.uid()) AND m.receiver_user_id = users.id)
         OR (m.receiver_user_id = (select auth.uid()) AND m.sender_user_id = users.id)
    )
  );

DROP POLICY IF EXISTS "Users can update their own profile" ON users;
CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (id = (select auth.uid()));

-- listings table
DROP POLICY IF EXISTS "Active users can create listings" ON listings;
CREATE POLICY "Active users can create listings"
  ON listings FOR INSERT
  TO authenticated
  WITH CHECK (
    user_id = (select auth.uid()) AND
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = (select auth.uid()) 
      AND is_disabled = false
    )
  );

DROP POLICY IF EXISTS "Users can update their own listings" ON listings;
CREATE POLICY "Users can update their own listings"
  ON listings FOR UPDATE
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can delete their own listings" ON listings;
CREATE POLICY "Users can delete their own listings"
  ON listings FOR DELETE
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "listings_view_approved_or_own_or_admin" ON listings;
CREATE POLICY "listings_view_approved_or_own_or_admin"
  ON listings FOR SELECT
  TO authenticated
  USING (
    (status = 'approved' AND is_hidden = false AND is_removed = false) OR
    user_id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = (select auth.uid()) 
      AND role = 'admin'
    )
  );

-- listing_images table
DROP POLICY IF EXISTS "Users can create images for their listings" ON listing_images;
CREATE POLICY "Users can create images for their listings"
  ON listing_images FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM listings 
      WHERE listings.id = listing_images.listing_id 
      AND listings.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can update images for their listings" ON listing_images;
CREATE POLICY "Users can update images for their listings"
  ON listing_images FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM listings 
      WHERE listings.id = listing_images.listing_id 
      AND listings.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Users can delete images from their listings" ON listing_images;
CREATE POLICY "Users can delete images from their listings"
  ON listing_images FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM listings 
      WHERE listings.id = listing_images.listing_id 
      AND listings.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Anyone can view images for visible listings" ON listing_images;
CREATE POLICY "Anyone can view images for visible listings"
  ON listing_images FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM listings 
      WHERE listings.id = listing_images.listing_id
      AND (
        (listings.status = 'approved' AND listings.is_hidden = false AND listings.is_removed = false) OR
        listings.user_id = (select auth.uid()) OR
        EXISTS (
          SELECT 1 FROM users 
          WHERE users.id = (select auth.uid()) 
          AND users.role = 'admin'
        )
      )
    )
  );

-- messages table
DROP POLICY IF EXISTS "Users can view messages where they are sender or receiver" ON messages;
CREATE POLICY "Users can view messages where they are sender or receiver"
  ON messages FOR SELECT
  TO authenticated
  USING (
    sender_user_id = (select auth.uid()) OR 
    receiver_user_id = (select auth.uid())
  );

DROP POLICY IF EXISTS "Users can create messages" ON messages;
CREATE POLICY "Users can create messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (sender_user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can update messages they received" ON messages;
CREATE POLICY "Users can update messages they received"
  ON messages FOR UPDATE
  TO authenticated
  USING (receiver_user_id = (select auth.uid()));

-- reports table
DROP POLICY IF EXISTS "Users can view own reports" ON reports;
CREATE POLICY "Users can view own reports"
  ON reports FOR SELECT
  TO authenticated
  USING (reporter_user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can create reports" ON reports;
CREATE POLICY "Users can create reports"
  ON reports FOR INSERT
  TO authenticated
  WITH CHECK (reporter_user_id = (select auth.uid()));

-- importer_applications table
DROP POLICY IF EXISTS "Users can view own applications" ON importer_applications;
CREATE POLICY "Users can view own applications"
  ON importer_applications FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can create own applications" ON importer_applications;
CREATE POLICY "Users can create own applications"
  ON importer_applications FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Admins can view all applications" ON importer_applications;
CREATE POLICY "Admins can view all applications"
  ON importer_applications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = (select auth.uid()) 
      AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Admins can update all applications" ON importer_applications;
CREATE POLICY "Admins can update all applications"
  ON importer_applications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = (select auth.uid()) 
      AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS "importer_apps_view_own_or_admin" ON importer_applications;
CREATE POLICY "importer_apps_view_own_or_admin"
  ON importer_applications FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = (select auth.uid()) 
      AND role = 'admin'
    )
  );

DROP POLICY IF EXISTS "Users can create applications" ON importer_applications;

DROP POLICY IF EXISTS "Users can update their own pending applications" ON importer_applications;
CREATE POLICY "Users can update their own pending applications"
  ON importer_applications FOR UPDATE
  TO authenticated
  USING (
    user_id = (select auth.uid()) AND 
    status = 'pending'
  );

-- seller_verification_applications table
DROP POLICY IF EXISTS "Users can create seller verification applications" ON seller_verification_applications;
CREATE POLICY "Users can create seller verification applications"
  ON seller_verification_applications FOR INSERT
  TO authenticated
  WITH CHECK (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "Users can view own seller verification applications" ON seller_verification_applications;
CREATE POLICY "Users can view own seller verification applications"
  ON seller_verification_applications FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "seller_verif_view_own_or_admin" ON seller_verification_applications;
CREATE POLICY "seller_verif_view_own_or_admin"
  ON seller_verification_applications FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = (select auth.uid()) 
      AND role = 'admin'
    )
  );

-- support_tickets table
DROP POLICY IF EXISTS "Users can view their own tickets" ON support_tickets;
CREATE POLICY "Users can view their own tickets"
  ON support_tickets FOR SELECT
  TO authenticated
  USING (user_id = (select auth.uid()));

DROP POLICY IF EXISTS "support_tickets_view_own_or_admin" ON support_tickets;
CREATE POLICY "support_tickets_view_own_or_admin"
  ON support_tickets FOR SELECT
  TO authenticated
  USING (
    user_id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = (select auth.uid()) 
      AND role = 'admin'
    )
  );

-- listing_reports table
DROP POLICY IF EXISTS "Users can view their own reports" ON listing_reports;
CREATE POLICY "Users can view their own reports"
  ON listing_reports FOR SELECT
  TO authenticated
  USING (reporter_user_id = (select auth.uid()));

DROP POLICY IF EXISTS "listing_reports_view_own_or_admin" ON listing_reports;
CREATE POLICY "listing_reports_view_own_or_admin"
  ON listing_reports FOR SELECT
  TO authenticated
  USING (
    reporter_user_id = (select auth.uid()) OR
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = (select auth.uid()) 
      AND role = 'admin'
    )
  );

-- event_analytics table
DROP POLICY IF EXISTS "Admins can read analytics" ON event_analytics;
CREATE POLICY "Admins can read analytics"
  ON event_analytics FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = (select auth.uid()) 
      AND role = 'admin'
    )
  );

-- =====================================================
-- SECTION 5: Fix Function Search Paths
-- =====================================================

-- Set explicit search_path on all functions with correct signatures
ALTER FUNCTION sync_seller_verification_on_importer_approval() 
  SET search_path = public, pg_temp;

ALTER FUNCTION update_updated_at_column() 
  SET search_path = public, pg_temp;

ALTER FUNCTION mark_messages_seen(uuid, uuid, uuid) 
  SET search_path = public, pg_temp;

ALTER FUNCTION mark_messages_delivered(uuid, uuid, uuid) 
  SET search_path = public, pg_temp;

ALTER FUNCTION compute_seller_verification(uuid) 
  SET search_path = public, pg_temp;

ALTER FUNCTION update_my_last_seen() 
  SET search_path = public, pg_temp;

ALTER FUNCTION get_participant_last_seen(uuid) 
  SET search_path = public, pg_temp;

ALTER FUNCTION is_admin() 
  SET search_path = public, pg_temp;

-- =====================================================
-- SECTION 6: Remove Redundant Policies (Keep Most Comprehensive)
-- =====================================================

-- Remove duplicate policies to avoid "Multiple Permissive Policies" warnings
-- We keep the most comprehensive version and drop duplicates

-- importer_applications: Drop duplicates, keep comprehensive ones
DROP POLICY IF EXISTS "Users can view own applications" ON importer_applications;
DROP POLICY IF EXISTS "Admins can view all applications" ON importer_applications;
-- Keep: importer_apps_view_own_or_admin (covers both)

-- listing_reports: Drop duplicate
DROP POLICY IF EXISTS "Users can view their own reports" ON listing_reports;
-- Keep: listing_reports_view_own_or_admin

-- seller_verification_applications: Drop duplicate
DROP POLICY IF EXISTS "Users can view own seller verification applications" ON seller_verification_applications;
-- Keep: seller_verif_view_own_or_admin

-- support_tickets: Drop duplicate
DROP POLICY IF EXISTS "Users can view their own tickets" ON support_tickets;
-- Keep: support_tickets_view_own_or_admin
