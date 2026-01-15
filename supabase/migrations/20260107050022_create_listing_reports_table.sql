/*
  # Create Listing Reports Table

  1. New Tables
    - `listing_reports`
      - `id` (uuid, primary key)
      - `listing_id` (uuid, references listings)
      - `listing_owner_id` (uuid, references users - seller)
      - `reporter_user_id` (uuid, nullable - can be guest)
      - `reporter_contact` (text, nullable - email/phone for guests)
      - `reason` (text - report reason)
      - `details` (text - detailed description)
      - `attachments` (jsonb, nullable - array of image URLs)
      - `status` (text - OPEN, IN_REVIEW, ACTION_TAKEN, DISMISSED)
      - `admin_notes` (text, nullable)
      - `action_taken` (text, nullable - HIDE_LISTING, REMOVE_LISTING, WARN_SELLER, NO_ACTION)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
      - `resolved_at` (timestamptz, nullable)

  2. Security
    - Enable RLS on `listing_reports` table
    - Allow authenticated and anonymous users to create reports
    - Users can view their own reports
    - Admins can view and manage all reports

  3. Indexes
    - Index on listing_id for fast lookups
    - Index on status for filtering
    - Index on created_at for sorting
*/

CREATE TABLE IF NOT EXISTS listing_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  listing_owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reporter_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reporter_contact text,
  reason text NOT NULL CHECK (reason IN (
    'SCAM_FRAUD',
    'PROHIBITED_ITEM',
    'FAKE_MISLEADING',
    'HARASSMENT_INAPPROPRIATE',
    'SPAM_DUPLICATE',
    'STOLEN_ITEM',
    'OTHER'
  )),
  details text NOT NULL CHECK (length(details) >= 10),
  attachments jsonb DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_REVIEW', 'ACTION_TAKEN', 'DISMISSED')),
  admin_notes text,
  action_taken text CHECK (action_taken IN ('HIDE_LISTING', 'REMOVE_LISTING', 'WARN_SELLER', 'NO_ACTION')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  resolved_at timestamptz
);

ALTER TABLE listing_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can create listing reports"
  ON listing_reports
  FOR INSERT
  TO authenticated, anon
  WITH CHECK (true);

CREATE POLICY "Users can view their own reports"
  ON listing_reports
  FOR SELECT
  TO authenticated
  USING (auth.uid() = reporter_user_id);

CREATE POLICY "Admins can view all listing reports"
  ON listing_reports
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Admins can update listing reports"
  ON listing_reports
  FOR UPDATE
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

CREATE INDEX IF NOT EXISTS idx_listing_reports_listing_id ON listing_reports(listing_id);
CREATE INDEX IF NOT EXISTS idx_listing_reports_status ON listing_reports(status);
CREATE INDEX IF NOT EXISTS idx_listing_reports_created_at ON listing_reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_listing_reports_reporter_user_id ON listing_reports(reporter_user_id);