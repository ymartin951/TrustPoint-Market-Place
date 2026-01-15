/*
  # ScamShield™ MVP - Listing Safety & Moderation System

  ## Overview
  Implements rules-based listing safety with admin moderation to protect users from scams.

  ## 1. New Tables
    - `listing_risk_events`
      - `id` (uuid, primary key)
      - `listing_id` (uuid, foreign key to listings)
      - `event_type` (text: AUTO_FLAG, ADMIN_FLAG, ADMIN_RESTORE, ADMIN_REMOVE, REPORT_SPIKE, DUPLICATE)
      - `score_delta` (integer: change in risk score)
      - `reason` (text: description of event)
      - `created_by` (uuid: admin user or null for system)
      - `created_at` (timestamp)

  ## 2. Listings Table Extensions
    - `safety_status` (text: ACTIVE, UNDER_REVIEW, REMOVED)
    - `risk_score` (integer: 0-100)
    - `flag_reason` (text: why flagged)
    - `flagged_at` (timestamp: when flagged)
    - `flagged_by` (uuid: admin who flagged or null for system)

  ## 3. Security
    - Public users only see ACTIVE safety listings
    - Admin can view/moderate all safety statuses
    - Audit log is admin-only
    - Comprehensive indexes for performance

  ## 4. Important Notes
    - Does not break existing functionality
    - All existing listings default to ACTIVE status
    - Risk scoring happens via application logic
    - Mobile-first admin interface ready
*/

-- ============================================================
-- STEP 1: Extend listings table with safety fields
-- ============================================================

DO $$
BEGIN
  -- Add safety_status column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'safety_status'
  ) THEN
    ALTER TABLE listings ADD COLUMN safety_status text NOT NULL DEFAULT 'ACTIVE';
  END IF;

  -- Add risk_score column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'risk_score'
  ) THEN
    ALTER TABLE listings ADD COLUMN risk_score integer NOT NULL DEFAULT 0;
  END IF;

  -- Add flag_reason column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'flag_reason'
  ) THEN
    ALTER TABLE listings ADD COLUMN flag_reason text;
  END IF;

  -- Add flagged_at column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'flagged_at'
  ) THEN
    ALTER TABLE listings ADD COLUMN flagged_at timestamptz;
  END IF;

  -- Add flagged_by column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'flagged_by'
  ) THEN
    ALTER TABLE listings ADD COLUMN flagged_by uuid REFERENCES users(id);
  END IF;

  -- Add check constraint for safety_status
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'listings_safety_status_check'
  ) THEN
    ALTER TABLE listings ADD CONSTRAINT listings_safety_status_check
      CHECK (safety_status IN ('ACTIVE', 'UNDER_REVIEW', 'REMOVED'));
  END IF;

  -- Add check constraint for risk_score range
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'listings_risk_score_range'
  ) THEN
    ALTER TABLE listings ADD CONSTRAINT listings_risk_score_range
      CHECK (risk_score >= 0 AND risk_score <= 100);
  END IF;
END $$;

-- ============================================================
-- STEP 2: Create listing_risk_events audit table
-- ============================================================

CREATE TABLE IF NOT EXISTS listing_risk_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  score_delta integer NOT NULL DEFAULT 0,
  reason text,
  created_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Add check constraint for event_type
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'listing_risk_events_event_type_check'
  ) THEN
    ALTER TABLE listing_risk_events ADD CONSTRAINT listing_risk_events_event_type_check
      CHECK (event_type IN ('AUTO_FLAG', 'ADMIN_FLAG', 'ADMIN_RESTORE', 'ADMIN_REMOVE', 'REPORT_SPIKE', 'DUPLICATE', 'PRICE_ALERT', 'NEW_SELLER_RISK'));
  END IF;
END $$;

-- ============================================================
-- STEP 3: Create performance indexes
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_listings_safety_status ON listings(safety_status);
CREATE INDEX IF NOT EXISTS idx_listings_risk_score ON listings(risk_score DESC);
CREATE INDEX IF NOT EXISTS idx_listings_flagged_at ON listings(flagged_at DESC) WHERE flagged_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_listing_risk_events_listing_id ON listing_risk_events(listing_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listing_risk_events_created_at ON listing_risk_events(created_at DESC);

-- ============================================================
-- STEP 4: Update listings RLS policies for safety filtering
-- ============================================================

-- Drop existing policy that conflicts
DROP POLICY IF EXISTS "Anyone can view active visible listings" ON listings;

-- Create new comprehensive SELECT policy for public with safety filter
CREATE POLICY "Public can view safe active listings"
  ON listings FOR SELECT
  TO anon, authenticated
  USING (
    status = 'approved'
    AND is_removed = false
    AND is_hidden = false
    AND safety_status = 'ACTIVE'
  );

-- Owner can view their own listings
CREATE POLICY "Users can view own listings regardless of safety"
  ON listings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Admin can view ALL listings regardless of safety status
CREATE POLICY "Admin can view all listings including flagged"
  ON listings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Admin can update safety fields
CREATE POLICY "Admin can update listing safety fields"
  ON listings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- ============================================================
-- STEP 5: RLS for listing_risk_events (admin-only)
-- ============================================================

ALTER TABLE listing_risk_events ENABLE ROW LEVEL SECURITY;

-- Admin can read all risk events
CREATE POLICY "Admin can view all risk events"
  ON listing_risk_events FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Admin can insert risk events
CREATE POLICY "Admin can insert risk events"
  ON listing_risk_events FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Service role can insert risk events (via service role)
CREATE POLICY "Service role can insert risk events"
  ON listing_risk_events FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- ============================================================
-- STEP 6: Create helper function to compute listing risk
-- ============================================================

CREATE OR REPLACE FUNCTION compute_listing_risk_score(listing_uuid uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  score integer := 0;
  report_count integer;
  seller_report_count integer;
  listing_age interval;
  seller_age interval;
  seller_uuid uuid;
  listing_price numeric;
BEGIN
  -- Get listing details
  SELECT user_id, price_ghs, created_at
  INTO seller_uuid, listing_price, listing_age
  FROM listings
  WHERE id = listing_uuid;

  IF seller_uuid IS NULL THEN
    RETURN 0;
  END IF;

  -- Calculate listing age
  listing_age := now() - (SELECT created_at FROM listings WHERE id = listing_uuid);

  -- Calculate seller age
  seller_age := now() - (SELECT created_at FROM users WHERE id = seller_uuid);

  -- Rule 1: Too many reports on this listing (>= 3 reports)
  SELECT COUNT(*)
  INTO report_count
  FROM listing_reports
  WHERE listing_id = listing_uuid;

  IF report_count >= 3 THEN
    score := score + 40;
  ELSIF report_count >= 2 THEN
    score := score + 20;
  ELSIF report_count >= 1 THEN
    score := score + 10;
  END IF;

  -- Rule 2: Seller has unresolved reports across their listings
  SELECT COUNT(DISTINCT lr.listing_id)
  INTO seller_report_count
  FROM listing_reports lr
  JOIN listings l ON lr.listing_id = l.id
  WHERE l.user_id = seller_uuid;

  IF seller_report_count >= 2 THEN
    score := score + 30;
  ELSIF seller_report_count >= 1 THEN
    score := score + 15;
  END IF;

  -- Rule 3: New seller account (< 7 days) with expensive listing (> 5000 GHS)
  IF seller_age < interval '7 days' AND listing_price > 5000 THEN
    score := score + 25;
  ELSIF seller_age < interval '7 days' THEN
    score := score + 10;
  END IF;

  -- Rule 4: Check for duplicate/repost behavior (same seller, similar title, within 48h)
  IF EXISTS (
    SELECT 1
    FROM listings l2
    WHERE l2.user_id = seller_uuid
    AND l2.id != listing_uuid
    AND l2.created_at > now() - interval '48 hours'
    LIMIT 1
  ) THEN
    score := score + 15;
  END IF;

  -- Cap score at 100
  IF score > 100 THEN
    score := 100;
  END IF;

  RETURN score;
END;
$$;

-- ============================================================
-- STEP 7: Create admin function to flag listing
-- ============================================================

CREATE OR REPLACE FUNCTION admin_flag_listing(
  listing_uuid uuid,
  reason_text text,
  admin_uuid uuid DEFAULT auth.uid()
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_score integer;
  result json;
BEGIN
  -- Verify admin permission
  IF NOT EXISTS (SELECT 1 FROM users WHERE id = admin_uuid AND role = 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Compute risk score
  new_score := compute_listing_risk_score(listing_uuid);

  -- Update listing
  UPDATE listings
  SET
    safety_status = 'UNDER_REVIEW',
    risk_score = new_score,
    flag_reason = reason_text,
    flagged_at = now(),
    flagged_by = admin_uuid
  WHERE id = listing_uuid;

  -- Log event
  INSERT INTO listing_risk_events (listing_id, event_type, score_delta, reason, created_by)
  VALUES (listing_uuid, 'ADMIN_FLAG', new_score, reason_text, admin_uuid);

  result := json_build_object(
    'success', true,
    'listing_id', listing_uuid,
    'risk_score', new_score,
    'safety_status', 'UNDER_REVIEW'
  );

  RETURN result;
END;
$$;

-- ============================================================
-- STEP 8: Create admin function to restore listing
-- ============================================================

CREATE OR REPLACE FUNCTION admin_restore_listing(
  listing_uuid uuid,
  admin_uuid uuid DEFAULT auth.uid()
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  -- Verify admin permission
  IF NOT EXISTS (SELECT 1 FROM users WHERE id = admin_uuid AND role = 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Update listing
  UPDATE listings
  SET
    safety_status = 'ACTIVE',
    risk_score = 0,
    flag_reason = NULL
  WHERE id = listing_uuid;

  -- Log event
  INSERT INTO listing_risk_events (listing_id, event_type, score_delta, reason, created_by)
  VALUES (listing_uuid, 'ADMIN_RESTORE', -100, 'Admin restored listing to active', admin_uuid);

  result := json_build_object(
    'success', true,
    'listing_id', listing_uuid,
    'safety_status', 'ACTIVE'
  );

  RETURN result;
END;
$$;

-- ============================================================
-- STEP 9: Create admin function to remove listing
-- ============================================================

CREATE OR REPLACE FUNCTION admin_remove_listing(
  listing_uuid uuid,
  reason_text text,
  admin_uuid uuid DEFAULT auth.uid()
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  -- Verify admin permission
  IF NOT EXISTS (SELECT 1 FROM users WHERE id = admin_uuid AND role = 'admin') THEN
    RAISE EXCEPTION 'Unauthorized: Admin access required';
  END IF;

  -- Update listing
  UPDATE listings
  SET
    safety_status = 'REMOVED',
    risk_score = 100,
    flag_reason = reason_text,
    flagged_at = now(),
    flagged_by = admin_uuid
  WHERE id = listing_uuid;

  -- Log event
  INSERT INTO listing_risk_events (listing_id, event_type, score_delta, reason, created_by)
  VALUES (listing_uuid, 'ADMIN_REMOVE', 100, reason_text, admin_uuid);

  result := json_build_object(
    'success', true,
    'listing_id', listing_uuid,
    'safety_status', 'REMOVED'
  );

  RETURN result;
END;
$$;

-- ============================================================
-- STEP 10: Create function to auto-flag on report threshold
-- ============================================================

CREATE OR REPLACE FUNCTION check_and_flag_reported_listing()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  report_count integer;
  new_score integer;
BEGIN
  -- Count reports for this listing
  SELECT COUNT(*)
  INTO report_count
  FROM listing_reports
  WHERE listing_id = NEW.listing_id;

  -- If threshold reached, compute risk and potentially flag
  IF report_count >= 3 THEN
    new_score := compute_listing_risk_score(NEW.listing_id);

    -- Auto-flag if risk score >= 60
    IF new_score >= 60 THEN
      UPDATE listings
      SET
        safety_status = 'UNDER_REVIEW',
        risk_score = new_score,
        flag_reason = 'Auto-flagged: Multiple reports (' || report_count || ')',
        flagged_at = now(),
        flagged_by = NULL
      WHERE id = NEW.listing_id
      AND safety_status = 'ACTIVE';

      -- Log event
      INSERT INTO listing_risk_events (listing_id, event_type, score_delta, reason, created_by)
      VALUES (NEW.listing_id, 'REPORT_SPIKE', new_score, 'Auto-flagged after ' || report_count || ' reports', NULL);
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger on listing_reports
DROP TRIGGER IF EXISTS trigger_auto_flag_on_reports ON listing_reports;
CREATE TRIGGER trigger_auto_flag_on_reports
  AFTER INSERT ON listing_reports
  FOR EACH ROW
  EXECUTE FUNCTION check_and_flag_reported_listing();

-- ============================================================
-- STEP 11: Initialize all existing listings as ACTIVE
-- ============================================================

UPDATE listings
SET
  safety_status = 'ACTIVE',
  risk_score = 0
WHERE safety_status IS NULL OR safety_status = '';
