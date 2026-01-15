/*
  # Fix Seller Verification RLS Policies to Prevent Recursion

  1. Problem
    - Admin policies query the users table from within RLS policies
    - This causes the same infinite recursion error we fixed earlier
  
  2. Solution
    - Drop the recursive admin policies
    - Recreate them using the is_admin() helper function (bypasses RLS)
  
  3. Policies Updated
    - "Admins can view all seller verification applications"
    - "Admins can update seller verification applications"
  
  4. Security
    - Same security level maintained
    - Admins can view and update all applications
    - Regular users can only view/create their own
*/

-- Drop the recursive admin policies
DROP POLICY IF EXISTS "Admins can view all seller verification applications" ON seller_verification_applications;
DROP POLICY IF EXISTS "Admins can update seller verification applications" ON seller_verification_applications;

-- Recreate admin view policy using is_admin() helper (no recursion!)
CREATE POLICY "Admins can view all seller verification applications"
  ON seller_verification_applications
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = user_id OR public.is_admin()
  );

-- Recreate admin update policy using is_admin() helper (no recursion!)
CREATE POLICY "Admins can update seller verification applications"
  ON seller_verification_applications
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());