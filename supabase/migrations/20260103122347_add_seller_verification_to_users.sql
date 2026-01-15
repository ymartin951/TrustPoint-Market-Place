/*
  # Add Seller Verification Fields to Users Table

  1. Changes to users table
    - Add `seller_verification_status` (enum: none, pending, approved, rejected)
    - Add `is_verified_seller` (boolean, default false)
    - Add `seller_verified_at` (timestamp, nullable)
  
  2. Purpose
    - Support regular seller verification (identity-based)
    - Separate from importer verification (business-based)
    - Allows sellers to verify their identity for buyer trust
  
  3. Notes
    - Default status is 'none' (no verification applied)
    - Verification is completely optional
    - Does not affect ability to create listings
*/

-- Add seller verification fields to users table
DO $$
BEGIN
  -- Add seller_verification_status column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'seller_verification_status'
  ) THEN
    ALTER TABLE users ADD COLUMN seller_verification_status text DEFAULT 'none' CHECK (seller_verification_status IN ('none', 'pending', 'approved', 'rejected'));
  END IF;

  -- Add is_verified_seller column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'is_verified_seller'
  ) THEN
    ALTER TABLE users ADD COLUMN is_verified_seller boolean DEFAULT false;
  END IF;

  -- Add seller_verified_at column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'seller_verified_at'
  ) THEN
    ALTER TABLE users ADD COLUMN seller_verified_at timestamptz;
  END IF;
END $$;

-- Create index for querying verified sellers
CREATE INDEX IF NOT EXISTS idx_users_is_verified_seller ON users(is_verified_seller) WHERE is_verified_seller = true;
CREATE INDEX IF NOT EXISTS idx_users_seller_verification_status ON users(seller_verification_status);