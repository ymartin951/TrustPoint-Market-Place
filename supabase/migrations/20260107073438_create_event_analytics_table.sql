/*
  # Create Event Analytics Table

  1. New Tables
    - `event_analytics`
      - `id` (uuid, primary key) - Unique event identifier
      - `event_name` (text, not null) - Event type (listing_view, contact_seller_click, etc.)
      - `event_time` (timestamptz, not null) - Server-side timestamp
      - `user_type` (text, not null) - "anon" or "authenticated" (no user_id for privacy)
      - `listing_id` (text, nullable) - Reference to listing if applicable
      - `category` (text, nullable) - Listing category
      - `location` (text, nullable) - Region/location
      - `source` (text, nullable) - Source of event (help_page, footer, listing, etc.)
      - `metadata` (jsonb, nullable) - Non-sensitive additional data
      - `created_at` (timestamptz, default now()) - Record creation time

  2. Indexes
    - Index on event_name and event_time for fast filtering
    - Index on listing_id for listing-specific queries
    - Index on category for category analysis
    - Index on location for regional analysis
    - Index on event_time for date range queries

  3. Security
    - Enable RLS on event_analytics table
    - Only admins can read analytics data
    - Service role can insert events (via Edge Function)
*/

-- Create event_analytics table
CREATE TABLE IF NOT EXISTS event_analytics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name text NOT NULL,
  event_time timestamptz NOT NULL DEFAULT now(),
  user_type text NOT NULL DEFAULT 'anon',
  listing_id text,
  category text,
  location text,
  source text,
  metadata jsonb,
  created_at timestamptz DEFAULT now(),
  
  -- Constraints
  CONSTRAINT valid_event_name CHECK (event_name IN (
    'page_view',
    'listing_view',
    'contact_seller_click',
    'listing_create',
    'report_listing',
    'whatsapp_support_click',
    'trustpoint_pay_notice_view',
    'category_view',
    'search_performed'
  )),
  CONSTRAINT valid_user_type CHECK (user_type IN ('anon', 'authenticated'))
);

-- Create indexes for fast queries
CREATE INDEX IF NOT EXISTS idx_event_analytics_event_name_time 
  ON event_analytics(event_name, event_time DESC);

CREATE INDEX IF NOT EXISTS idx_event_analytics_listing_id 
  ON event_analytics(listing_id) 
  WHERE listing_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_event_analytics_category 
  ON event_analytics(category) 
  WHERE category IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_event_analytics_location 
  ON event_analytics(location) 
  WHERE location IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_event_analytics_event_time 
  ON event_analytics(event_time DESC);

-- Enable RLS
ALTER TABLE event_analytics ENABLE ROW LEVEL SECURITY;

-- Policy: Only admins can read analytics
CREATE POLICY "Admins can read analytics"
  ON event_analytics
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Note: INSERT is done via Edge Function with service role
-- No direct INSERT policy needed for users

-- Add helpful comment
COMMENT ON TABLE event_analytics IS 'Internal analytics event tracking for admin dashboard. Privacy-safe: no personal data stored.';
