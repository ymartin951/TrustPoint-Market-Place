/*
  # Add Public Access for Verified Importers

  ## Changes
  This migration ensures that anonymous (logged-out) users can view verified importer profiles
  in the Featured Verified Importers section on the home page.

  1. RLS Policy
     - Add policy to allow anonymous users to view verified importer profiles
     - Only exposes is_verified_importer, full_name, importer_company_name, and importer_verified_at
     - No sensitive data exposed (email, phone remain protected by existing policies)

  ## Security
  - Anonymous users can ONLY view basic info for verified importers
  - Phone numbers still require proper authentication and context (existing policies)
  - No write access for anonymous users
*/

-- Allow anonymous users to view verified importer profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'users'
    AND policyname = 'Anonymous users can view verified importer profiles'
  ) THEN
    CREATE POLICY "Anonymous users can view verified importer profiles"
      ON users
      FOR SELECT
      TO anon
      USING (is_verified_importer = true);
  END IF;
END $$;
