-- Update listings status to support approval workflow
ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_status_check;

ALTER TABLE listings ADD CONSTRAINT listings_status_check 
  CHECK (status IN ('pending', 'approved', 'rejected', 'active', 'sold', 'paused'));

-- Update existing active listings to approved
UPDATE listings SET status = 'approved' WHERE status = 'active';

-- Set default to pending
ALTER TABLE listings ALTER COLUMN status SET DEFAULT 'pending';