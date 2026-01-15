/*
  # Update Importer Applications Table Structure

  ## Overview
  Ensures importer_applications table has all required fields and constraints
  to support the proper importer verification flow.

  ## Changes
  1. Add missing columns if they don't exist:
     - business_name (text, required)
     - phone (text, required)
     - business_location (text, required)
     - products_imported (text, required)
     - country_of_import (text, required)
     - admin_note (text, nullable) - for rejection reasons
     - reviewed_at (timestamptz, nullable) - when admin reviewed

  2. Ensure status enum constraint exists
  3. Add unique constraint to prevent multiple pending applications per user
  4. Update RLS policies if needed

  ## Business Rules
  - Each user can only have ONE pending application at a time
  - After approval/rejection, user can submit a new application
  - Admin must provide note when rejecting
*/

-- Add missing columns to importer_applications
DO $$
BEGIN
  -- business_name
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'business_name'
  ) THEN
    ALTER TABLE importer_applications ADD COLUMN business_name text NOT NULL DEFAULT '';
  END IF;

  -- phone
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'phone'
  ) THEN
    ALTER TABLE importer_applications ADD COLUMN phone text NOT NULL DEFAULT '';
  END IF;

  -- business_location
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'business_location'
  ) THEN
    ALTER TABLE importer_applications ADD COLUMN business_location text NOT NULL DEFAULT '';
  END IF;

  -- products_imported
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'products_imported'
  ) THEN
    ALTER TABLE importer_applications ADD COLUMN products_imported text NOT NULL DEFAULT '';
  END IF;

  -- country_of_import
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'country_of_import'
  ) THEN
    ALTER TABLE importer_applications ADD COLUMN country_of_import text NOT NULL DEFAULT '';
  END IF;

  -- admin_note
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'admin_note'
  ) THEN
    ALTER TABLE importer_applications ADD COLUMN admin_note text;
  END IF;

  -- reviewed_at
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'reviewed_at'
  ) THEN
    ALTER TABLE importer_applications ADD COLUMN reviewed_at timestamptz;
  END IF;
END $$;

-- Drop constraint name if it exists (in case it was created with a different name before)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'importer_applications_status_check'
    AND table_name = 'importer_applications'
  ) THEN
    ALTER TABLE importer_applications DROP CONSTRAINT importer_applications_status_check;
  END IF;
END $$;

-- Add status check constraint
ALTER TABLE importer_applications ADD CONSTRAINT importer_applications_status_check 
  CHECK (status IN ('pending', 'approved', 'rejected'));

-- Create partial unique index to prevent multiple pending applications per user
-- This allows users to reapply after approval/rejection
DROP INDEX IF EXISTS idx_one_pending_application_per_user;
CREATE UNIQUE INDEX idx_one_pending_application_per_user 
  ON importer_applications(user_id) 
  WHERE status = 'pending';

-- Update RLS policies for importer_applications
-- Users can view their own applications
DROP POLICY IF EXISTS "Users can view own applications" ON importer_applications;
CREATE POLICY "Users can view own applications"
  ON importer_applications FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Users can insert their own applications (if no pending application exists)
DROP POLICY IF EXISTS "Users can create own applications" ON importer_applications;
CREATE POLICY "Users can create own applications"
  ON importer_applications FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Admins can view all applications
DROP POLICY IF EXISTS "Admins can view all applications" ON importer_applications;
CREATE POLICY "Admins can view all applications"
  ON importer_applications FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Admins can update all applications (for approval/rejection)
DROP POLICY IF EXISTS "Admins can update all applications" ON importer_applications;
CREATE POLICY "Admins can update all applications"
  ON importer_applications FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );
