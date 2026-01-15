/*
  # Fix RLS Infinite Recursion - Final Comprehensive Solution

  ## Root Cause
  The is_admin() function and multiple policies query the users table to check
  if a user has role='admin'. When these are used in policies on the users table
  itself, or called during user queries, it creates infinite recursion.

  ## Solution
  1. Create user_roles table (no dependency on users RLS)
  2. Migrate role data from users to user_roles  
  3. Drop ALL policies that create circular dependencies
  4. Create new is_admin() that queries user_roles only
  5. Recreate all policies with the new function

  ## Tables Fixed
  - users, reports, listings, listing_images, importer_applications,
    seller_verification_applications, notifications, support_tickets, listing_reports
*/

-- ====================
-- STEP 1: CREATE USER_ROLES TABLE
-- ====================

CREATE TABLE IF NOT EXISTS public.user_roles (
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role text NOT NULL,
  created_at timestamptz DEFAULT now(),
  PRIMARY KEY (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_roles_select_own"
  ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);

-- ====================
-- STEP 2: MIGRATE DATA
-- ====================

INSERT INTO public.user_roles (user_id, role)
SELECT id, role FROM public.users WHERE role IS NOT NULL AND role != ''
ON CONFLICT DO NOTHING;

-- ====================
-- STEP 3: DROP ALL RECURSIVE POLICIES
-- ====================

DROP POLICY IF EXISTS "Admins can read all user profiles" ON public.users CASCADE;
DROP POLICY IF EXISTS "Admins can view all users" ON public.users CASCADE;
DROP POLICY IF EXISTS "Admins can manage users" ON public.users CASCADE;
DROP POLICY IF EXISTS "Admins can read all user profiles" ON public.users CASCADE;
DROP POLICY IF EXISTS "Admins can view all reports" ON public.reports CASCADE;
DROP POLICY IF EXISTS "Admins can update reports" ON public.reports CASCADE;
DROP POLICY IF EXISTS "Admins can delete reports" ON public.reports CASCADE;
DROP POLICY IF EXISTS "Anyone can view approved listings" ON public.listings CASCADE;
DROP POLICY IF EXISTS "Admins can manage all listings" ON public.listings CASCADE;
DROP POLICY IF EXISTS "Admins can delete any listing" ON public.listings CASCADE;
DROP POLICY IF EXISTS "Anyone can view active visible listings" ON public.listings CASCADE;
DROP POLICY IF EXISTS "Users can view their own applications" ON public.importer_applications CASCADE;
DROP POLICY IF EXISTS "Admins can update any application" ON public.importer_applications CASCADE;
DROP POLICY IF EXISTS "Admins can view all importer applications" ON public.importer_applications CASCADE;
DROP POLICY IF EXISTS "Admins can update importer applications" ON public.importer_applications CASCADE;
DROP POLICY IF EXISTS "Admins can delete importer applications" ON public.importer_applications CASCADE;
DROP POLICY IF EXISTS "Admins can view all seller verification applications" ON public.seller_verification_applications CASCADE;
DROP POLICY IF EXISTS "Admins can update seller verification applications" ON public.seller_verification_applications CASCADE;
DROP POLICY IF EXISTS "Admins can delete seller verification applications" ON public.seller_verification_applications CASCADE;
DROP POLICY IF EXISTS "Admins can view all listing images" ON public.listing_images CASCADE;
DROP POLICY IF EXISTS "Admins can create notifications" ON public.notifications CASCADE;
DROP POLICY IF EXISTS "Admins can view all notifications" ON public.notifications CASCADE;
DROP POLICY IF EXISTS "Admins can view all support tickets" ON public.support_tickets CASCADE;
DROP POLICY IF EXISTS "Admins can update support tickets" ON public.support_tickets CASCADE;
DROP POLICY IF EXISTS "Admins can delete support tickets" ON public.support_tickets CASCADE;
DROP POLICY IF EXISTS "Admins can view all listing reports" ON public.listing_reports CASCADE;
DROP POLICY IF EXISTS "Admins can update listing reports" ON public.listing_reports CASCADE;

-- ====================
-- STEP 4: DROP AND RECREATE is_admin()
-- ====================

DROP FUNCTION IF EXISTS public.is_admin() CASCADE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- ====================
-- STEP 5: USERS TABLE POLICIES
-- ====================

CREATE POLICY "users_select_own_or_admin"
  ON public.users FOR SELECT TO authenticated
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "users_update_admin"
  ON public.users FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "users_delete_admin"
  ON public.users FOR DELETE TO authenticated
  USING (public.is_admin());

-- ====================
-- STEP 6: REPORTS TABLE POLICIES
-- ====================

CREATE POLICY "reports_view_admin"
  ON public.reports FOR SELECT TO authenticated
  USING (public.is_admin());

CREATE POLICY "reports_update_admin"
  ON public.reports FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "reports_delete_admin"
  ON public.reports FOR DELETE TO authenticated
  USING (public.is_admin());

-- ====================
-- STEP 7: LISTINGS TABLE POLICIES
-- ====================

CREATE POLICY "listings_view_active_or_own_or_admin"
  ON public.listings FOR SELECT
  USING (
    (status = 'active' AND COALESCE(is_hidden, false) = false AND COALESCE(is_removed, false) = false)
    OR auth.uid() = user_id
    OR public.is_admin()
  );

CREATE POLICY "listings_update_admin"
  ON public.listings FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "listings_delete_admin"
  ON public.listings FOR DELETE TO authenticated
  USING (public.is_admin());

-- ====================
-- STEP 8: IMPORTER APPLICATIONS POLICIES
-- ====================

CREATE POLICY "importer_apps_view_own_or_admin"
  ON public.importer_applications FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "importer_apps_update_admin"
  ON public.importer_applications FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "importer_apps_delete_admin"
  ON public.importer_applications FOR DELETE TO authenticated
  USING (public.is_admin());

-- ====================
-- STEP 9: SELLER VERIFICATION POLICIES
-- ====================

CREATE POLICY "seller_verif_view_own_or_admin"
  ON public.seller_verification_applications FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "seller_verif_update_admin"
  ON public.seller_verification_applications FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "seller_verif_delete_admin"
  ON public.seller_verification_applications FOR DELETE TO authenticated
  USING (public.is_admin());

-- ====================
-- STEP 10: LISTING IMAGES POLICIES
-- ====================

CREATE POLICY "listing_images_view_admin"
  ON public.listing_images FOR SELECT TO authenticated
  USING (public.is_admin());

-- ====================
-- STEP 11: NOTIFICATIONS POLICIES
-- ====================

CREATE POLICY "notifications_create_admin"
  ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "notifications_view_admin"
  ON public.notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

-- ====================
-- STEP 12: SUPPORT TICKETS POLICIES
-- ====================

CREATE POLICY "support_tickets_view_own_or_admin"
  ON public.support_tickets FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "support_tickets_update_admin"
  ON public.support_tickets FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "support_tickets_delete_admin"
  ON public.support_tickets FOR DELETE TO authenticated
  USING (public.is_admin());

-- ====================
-- STEP 13: LISTING REPORTS POLICIES
-- ====================

CREATE POLICY "listing_reports_view_own_or_admin"
  ON public.listing_reports FOR SELECT TO authenticated
  USING (auth.uid() = reporter_user_id OR public.is_admin());

CREATE POLICY "listing_reports_update_admin"
  ON public.listing_reports FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());