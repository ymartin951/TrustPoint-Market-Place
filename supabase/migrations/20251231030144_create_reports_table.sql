-- Create reports table for user flagging system
CREATE TABLE IF NOT EXISTS reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  reason text NOT NULL CHECK (reason IN ('spam', 'fraud', 'inappropriate', 'duplicate', 'other')),
  details text,
  status text DEFAULT 'open' NOT NULL CHECK (status IN ('open', 'closed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  closed_by_admin_id uuid REFERENCES users(id) ON DELETE SET NULL,
  closed_at timestamptz
);

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS reports_reporter_idx ON reports(reporter_user_id);
CREATE INDEX IF NOT EXISTS reports_listing_idx ON reports(listing_id);
CREATE INDEX IF NOT EXISTS reports_status_idx ON reports(status);
CREATE INDEX IF NOT EXISTS reports_created_at_idx ON reports(created_at DESC);