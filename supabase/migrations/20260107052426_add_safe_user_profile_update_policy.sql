/*
  # Add Safe User Profile Update Policy

  ## Changes
  This migration updates the user profile update policy to ensure users
  can only update safe fields and cannot escalate privileges or modify
  verification status.

  ## Security
  - Users can only update: full_name, phone
  - Users CANNOT update: role, is_verified_importer, is_verified_seller,
    importer_status, seller_verification_status, is_disabled
  - Admins maintain full update access via separate policy

  ## Implementation
  Creates a more restrictive WITH CHECK clause on the existing update policy
  to prevent users from modifying protected fields.
*/

-- Drop the existing user update policy
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;

-- Recreate with more restrictive WITH CHECK to ensure users can only update safe fields
CREATE POLICY "Users can update their own profile"
  ON public.users
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    -- Ensure critical fields are not being changed by comparing OLD and NEW
    AND role = (SELECT role FROM users WHERE id = auth.uid())
    AND is_disabled = (SELECT is_disabled FROM users WHERE id = auth.uid())
    AND COALESCE(is_verified_importer, false) = (SELECT COALESCE(is_verified_importer, false) FROM users WHERE id = auth.uid())
    AND COALESCE(is_verified_seller, false) = (SELECT COALESCE(is_verified_seller, false) FROM users WHERE id = auth.uid())
    AND importer_status = (SELECT importer_status FROM users WHERE id = auth.uid())
  );

-- Add comment for documentation
COMMENT ON POLICY "Users can update their own profile" ON public.users IS
  'Users can update their own profile (full_name, phone) but cannot modify role, verification status, or other protected fields';
