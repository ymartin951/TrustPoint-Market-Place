/*
  # Add Notification Tracking to Importer Applications

  1. Changes
    - Add `status_notified` (boolean, default false) - tracks if applicant was notified
    - Add `status_notified_at` (timestamp, nullable) - when notification was sent
    - Add `status_notification_channel` (text, nullable) - notification method (whatsapp/in_app/email)
    - Add `reviewed_at` (timestamp, nullable) - when admin reviewed
    - Add `reviewed_by` (uuid, nullable) - which admin reviewed (references auth.users)
    
  2. Notes
    - These fields enable tracking of status notifications to applicants
    - Admin can notify via WhatsApp or in-app messages
    - Supports Ghana-friendly communication channels
*/

-- Add notification tracking fields to importer_applications
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'status_notified'
  ) THEN
    ALTER TABLE importer_applications 
    ADD COLUMN status_notified boolean DEFAULT false NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'status_notified_at'
  ) THEN
    ALTER TABLE importer_applications 
    ADD COLUMN status_notified_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'status_notification_channel'
  ) THEN
    ALTER TABLE importer_applications 
    ADD COLUMN status_notification_channel text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'reviewed_at'
  ) THEN
    ALTER TABLE importer_applications 
    ADD COLUMN reviewed_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'reviewed_by'
  ) THEN
    ALTER TABLE importer_applications 
    ADD COLUMN reviewed_by uuid REFERENCES auth.users(id);
  END IF;
END $$;

-- Add index on reviewed_by for performance
CREATE INDEX IF NOT EXISTS idx_importer_applications_reviewed_by 
ON importer_applications(reviewed_by);
