/*
  # Add Importer Verification to Users Table

  1. Changes to Users Table
    - `is_verified_importer` (boolean, default: false) - Whether user is a verified importer
    - `importer_verification_status` (text) - Status of verification: none, pending, approved, rejected
    - `importer_verified_at` (timestamptz) - When the user was verified as an importer
    - `importer_company_name` (text) - Optional company/business name
    - `importer_notes` (text) - Admin-only notes about verification

  2. Indexes
    - Index on is_verified_importer for filtering
    - Index on importer_verification_status for admin queries

  3. Notes
    - Default status is 'none'
    - Only admins can modify these fields
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'is_verified_importer'
  ) THEN
    ALTER TABLE users ADD COLUMN is_verified_importer boolean DEFAULT false NOT NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'importer_verification_status'
  ) THEN
    ALTER TABLE users ADD COLUMN importer_verification_status text DEFAULT 'none' NOT NULL 
      CHECK (importer_verification_status IN ('none', 'pending', 'approved', 'rejected'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'importer_verified_at'
  ) THEN
    ALTER TABLE users ADD COLUMN importer_verified_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'importer_company_name'
  ) THEN
    ALTER TABLE users ADD COLUMN importer_company_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'importer_notes'
  ) THEN
    ALTER TABLE users ADD COLUMN importer_notes text;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS users_is_verified_importer_idx ON users(is_verified_importer);
CREATE INDEX IF NOT EXISTS users_importer_verification_status_idx ON users(importer_verification_status);
