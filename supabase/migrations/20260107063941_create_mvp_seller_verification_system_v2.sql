/*
  # MVP Seller Verification System

  ## Description
  Creates the automated verification system based on TrustPoint MVP rules.
  A seller is verified if ALL conditions are met:
  - Has confirmed phone number (phone IS NOT NULL)
  - Account age >= 7 days
  - Has at least 1 active approved listing
  - Has zero unresolved listing reports against them

  ## Changes
  1. Create function to compute seller verification status
  2. Create view for easy querying of verification status
  3. Add indexes for performance

  ## Usage
  - Query: SELECT * FROM seller_verification_status WHERE user_id = 'xxx';
  - Function: SELECT compute_seller_verification(user_id);

  ## Notes
  - Verification is computed dynamically (no stored boolean)
  - This ensures verification status is always current
  - Performance optimized with proper indexes
  - View is accessible to all authenticated users (views don't use RLS)
*/

-- Function to compute if a seller meets MVP verification criteria
CREATE OR REPLACE FUNCTION compute_seller_verification(p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_has_phone boolean;
  v_account_age_days integer;
  v_active_listings_count integer;
  v_unresolved_reports_count integer;
BEGIN
  -- Check if user has phone number
  SELECT phone IS NOT NULL AND phone != ''
  INTO v_has_phone
  FROM users
  WHERE id = p_user_id;

  -- Get account age in days
  SELECT EXTRACT(DAY FROM (NOW() - created_at))::integer
  INTO v_account_age_days
  FROM users
  WHERE id = p_user_id;

  -- Count active approved listings
  SELECT COUNT(*)
  INTO v_active_listings_count
  FROM listings
  WHERE user_id = p_user_id
    AND status = 'approved'
    AND is_hidden = false
    AND is_removed = false;

  -- Count unresolved listing reports against this seller
  SELECT COUNT(*)
  INTO v_unresolved_reports_count
  FROM listing_reports lr
  JOIN listings l ON lr.listing_id = l.id
  WHERE l.user_id = p_user_id
    AND lr.status = 'pending';

  -- Return true only if ALL criteria are met
  RETURN (
    COALESCE(v_has_phone, false) = true AND
    COALESCE(v_account_age_days, 0) >= 7 AND
    COALESCE(v_active_listings_count, 0) >= 1 AND
    COALESCE(v_unresolved_reports_count, 0) = 0
  );
END;
$$;

-- Create a view for seller verification status with all metrics
CREATE OR REPLACE VIEW seller_verification_status AS
SELECT 
  u.id as user_id,
  u.email,
  u.full_name,
  u.phone,
  u.created_at,
  u.last_active_at,
  
  -- Phone verification
  (u.phone IS NOT NULL AND u.phone != '') as has_phone,
  
  -- Account age
  EXTRACT(DAY FROM (NOW() - u.created_at))::integer as account_age_days,
  (EXTRACT(DAY FROM (NOW() - u.created_at)) >= 7) as meets_age_requirement,
  
  -- Active listings count
  (
    SELECT COUNT(*)
    FROM listings l
    WHERE l.user_id = u.id
      AND l.status = 'approved'
      AND l.is_hidden = false
      AND l.is_removed = false
  ) as active_listings_count,
  
  (
    SELECT COUNT(*)
    FROM listings l
    WHERE l.user_id = u.id
      AND l.status = 'approved'
      AND l.is_hidden = false
      AND l.is_removed = false
  ) >= 1 as meets_listings_requirement,
  
  -- Unresolved reports count
  (
    SELECT COUNT(*)
    FROM listing_reports lr
    JOIN listings l ON lr.listing_id = l.id
    WHERE l.user_id = u.id
      AND lr.status = 'pending'
  ) as unresolved_reports_count,
  
  (
    SELECT COUNT(*)
    FROM listing_reports lr
    JOIN listings l ON lr.listing_id = l.id
    WHERE l.user_id = u.id
      AND lr.status = 'pending'
  ) = 0 as meets_reports_requirement,
  
  -- Overall verification status (MVP rules)
  compute_seller_verification(u.id) as is_mvp_verified,
  
  -- Manual verification status (admin approved)
  u.is_verified_seller as is_manually_verified,
  u.is_verified_importer as is_verified_importer,
  
  -- Combined verification (either MVP or manual or importer)
  (
    compute_seller_verification(u.id) = true OR
    COALESCE(u.is_verified_seller, false) = true OR
    COALESCE(u.is_verified_importer, false) = true
  ) as is_verified_any

FROM users u;

-- Grant access to authenticated users
GRANT SELECT ON seller_verification_status TO authenticated;
GRANT SELECT ON seller_verification_status TO anon;

-- Add helpful indexes for performance
CREATE INDEX IF NOT EXISTS idx_listings_user_status 
  ON listings(user_id, status) 
  WHERE status = 'approved' AND is_hidden = false AND is_removed = false;

CREATE INDEX IF NOT EXISTS idx_listing_reports_status 
  ON listing_reports(status) 
  WHERE status = 'pending';

COMMENT ON FUNCTION compute_seller_verification IS 'Computes MVP seller verification based on: phone confirmed, account age >= 7 days, active listings >= 1, unresolved reports = 0';
COMMENT ON VIEW seller_verification_status IS 'Real-time computed seller verification status with all trust metrics. Shows both MVP auto-verification and manual admin verification.';
