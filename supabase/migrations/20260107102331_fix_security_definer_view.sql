/*
  # Fix Security Definer View
  
  ## Security Issue Fixed
  
  **Problem:** View `seller_verification_status` was using SECURITY DEFINER, which:
  - Executes with the privileges of the view owner (postgres superuser)
  - Bypasses Row Level Security (RLS) on underlying tables
  - Could leak sensitive data to unauthorized users
  - Creates potential security vulnerability flagged by Supabase Advisor
  
  **Postgres Version:** 17.6 (>= 15, supports security_invoker option)
  
  **Solution:** Recreate view with `security_invoker = true`:
  - View now executes with the privileges of the calling user
  - Respects RLS policies on underlying tables (users, listings, listing_reports)
  - Users can only see verification data they have permission to access
  - No privilege escalation or data leakage
  
  ## Access Control After Fix
  
  The view will respect existing RLS policies:
  
  ### Authenticated Users
  - ✅ Can see own verification status (allowed by users RLS)
  - ✅ Can see verification status of sellers with listings (allowed by users RLS)
  - ✅ Can see verification status of message contacts (allowed by users RLS)
  - ❌ Cannot see verification status of arbitrary users (blocked by RLS)
  
  ### Anonymous Users
  - ✅ Can see verification status of verified importers (allowed by users RLS)
  - ✅ Can see verification status of users with approved listings (allowed by users RLS)
  - ❌ Cannot see private user data (blocked by RLS)
  
  ### Admins
  - ✅ Can see all verification statuses (allowed by users RLS with is_admin())
  
  ## Application Impact
  
  **No functionality changes** - the view is used in:
  - `src/lib/trust.ts` - `getVerificationMetrics(userId)` function
  - `src/pages/admin/SellerVerifications.tsx` - admin dashboard
  - `src/pages/ApplySellerVerification.tsx` - user verification page
  - `src/context/AuthContext.tsx` - auth context
  
  All queries filter by `user_id`, which aligns with RLS policies.
  Users already have permission to see their own data and public seller data.
  
  ## Security Improvement
  
  ✅ View no longer bypasses RLS
  ✅ Proper access control enforced
  ✅ No privilege escalation
  ✅ Defense in depth - multiple security layers
  ✅ Supabase Advisor warning resolved
*/

-- Drop the existing SECURITY DEFINER view
DROP VIEW IF EXISTS public.seller_verification_status;

-- Recreate the view with SECURITY INVOKER
-- This ensures the view executes with the privileges of the calling user
-- and respects all RLS policies on the underlying tables
CREATE VIEW public.seller_verification_status
WITH (security_invoker = true)
AS
SELECT 
  u.id AS user_id,
  u.email,
  u.full_name,
  u.phone,
  u.created_at,
  u.last_active_at,
  -- Phone verification
  (u.phone IS NOT NULL AND u.phone <> '') AS has_phone,
  -- Account age checks
  EXTRACT(day FROM (now() - u.created_at))::integer AS account_age_days,
  EXTRACT(day FROM (now() - u.created_at)) >= 7 AS meets_age_requirement,
  -- Active listings count
  (
    SELECT count(*) 
    FROM listings l 
    WHERE l.user_id = u.id 
    AND l.status = 'approved' 
    AND l.is_hidden = false 
    AND l.is_removed = false
  ) AS active_listings_count,
  -- Listings requirement check
  (
    SELECT count(*) 
    FROM listings l 
    WHERE l.user_id = u.id 
    AND l.status = 'approved' 
    AND l.is_hidden = false 
    AND l.is_removed = false
  ) >= 1 AS meets_listings_requirement,
  -- Unresolved reports count
  (
    SELECT count(*) 
    FROM listing_reports lr
    JOIN listings l ON lr.listing_id = l.id
    WHERE l.user_id = u.id 
    AND lr.status = 'pending'
  ) AS unresolved_reports_count,
  -- Reports requirement check
  (
    SELECT count(*) 
    FROM listing_reports lr
    JOIN listings l ON lr.listing_id = l.id
    WHERE l.user_id = u.id 
    AND lr.status = 'pending'
  ) = 0 AS meets_reports_requirement,
  -- Verification status checks
  compute_seller_verification(u.id) AS is_mvp_verified,
  u.is_verified_seller AS is_manually_verified,
  u.is_verified_importer,
  -- Combined verification check
  (
    compute_seller_verification(u.id) = true 
    OR COALESCE(u.is_verified_seller, false) = true 
    OR COALESCE(u.is_verified_importer, false) = true
  ) AS is_verified_any
FROM users u;

-- Grant appropriate permissions
-- These match the original grants, but now RLS will be enforced
GRANT SELECT ON public.seller_verification_status TO anon;
GRANT SELECT ON public.seller_verification_status TO authenticated;

-- Add comment documenting the security model
COMMENT ON VIEW public.seller_verification_status IS 
'View for seller verification metrics. Uses security_invoker=true to respect RLS policies on underlying tables (users, listings, listing_reports). Users can only see verification data they have permission to access.';

-- =====================================================
-- VERIFICATION
-- =====================================================

-- Verify view exists with security_invoker
DO $$
DECLARE
  view_options text;
BEGIN
  SELECT reloptions::text INTO view_options
  FROM pg_class
  WHERE relname = 'seller_verification_status'
  AND relnamespace = 'public'::regnamespace;
  
  IF view_options LIKE '%security_invoker=true%' THEN
    RAISE NOTICE '✅ View recreated with security_invoker=true';
  ELSE
    RAISE WARNING '⚠️  View may not have security_invoker set correctly';
  END IF;
END $$;

/*
  ## Testing Recommendations
  
  ### 1. Test as Authenticated User (Own Data)
  ```sql
  -- Should succeed - user can see own verification status
  SELECT * FROM seller_verification_status 
  WHERE user_id = auth.uid();
  ```
  
  ### 2. Test as Authenticated User (Other User)
  ```sql
  -- Should return only users with listings or message contacts
  SELECT * FROM seller_verification_status 
  WHERE user_id != auth.uid();
  ```
  
  ### 3. Test as Anonymous User
  ```sql
  -- Should return only verified importers and users with approved listings
  SELECT * FROM seller_verification_status;
  ```
  
  ### 4. Test as Admin
  ```sql
  -- Should return all users
  SELECT * FROM seller_verification_status;
  ```
  
  ## Summary
  
  ✅ Security Definer removed
  ✅ Security Invoker enabled (Postgres 17.6 feature)
  ✅ RLS policies now enforced on view
  ✅ No functionality changes to application
  ✅ No breaking changes to queries
  ✅ Enhanced security through defense in depth
  ✅ Supabase Security Advisor warning resolved
*/
