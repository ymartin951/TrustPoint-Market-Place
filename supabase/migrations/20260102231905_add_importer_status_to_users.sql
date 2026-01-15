/*
  # Add Importer Status Fields to Users Table

  ## Overview
  This migration separates regular sellers from importers by adding proper status tracking.
  Users start as regular sellers by default and must apply to become verified importers.

  ## Changes
  1. New Columns in users table:
     - `importer_status` (text enum: 'none', 'pending', 'approved', 'rejected')
       - Default: 'none' (regular seller, no application)
       - 'pending': Applied for importer status, awaiting review
       - 'approved': Verified importer
       - 'rejected': Application rejected, can re-apply
     
     - `verified_importer_at` (timestamptz, nullable)
       - Set when admin approves importer application
       - Used for sorting/display purposes

  ## Business Logic
  - All users start as regular sellers (importer_status = 'none')
  - Users must explicitly apply for importer verification
  - Only approved users get verified importer badge
  - Rejected users can still sell and can re-apply
  - Admin only sees users who have applied (not all users)

  ## Existing Fields
  - `is_verified_importer` (boolean) - remains for quick badge checks
  - This is set to true only when importer_status = 'approved'
*/

-- Add importer_status column with enum constraint
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'importer_status'
  ) THEN
    ALTER TABLE users ADD COLUMN importer_status text DEFAULT 'none' NOT NULL;
    
    -- Add check constraint for valid status values
    ALTER TABLE users ADD CONSTRAINT users_importer_status_check 
      CHECK (importer_status IN ('none', 'pending', 'approved', 'rejected'));
  END IF;
END $$;

-- Add verified_importer_at column
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'verified_importer_at'
  ) THEN
    ALTER TABLE users ADD COLUMN verified_importer_at timestamptz;
  END IF;
END $$;

-- Update existing verified importers to have proper status
-- (For any existing data where is_verified_importer = true)
UPDATE users
SET 
  importer_status = 'approved',
  verified_importer_at = COALESCE(verified_importer_at, created_at)
WHERE is_verified_importer = true AND importer_status = 'none';

-- Create index for efficient filtering of importer applications
CREATE INDEX IF NOT EXISTS idx_users_importer_status ON users(importer_status) 
WHERE importer_status != 'none';
