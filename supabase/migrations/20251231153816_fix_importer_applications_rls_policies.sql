/*
  # Fix Importer Applications RLS Policies

  1. Problem
    - Admin fetch was failing because the RLS policy used a nested subquery
    - The nested SELECT on users table created permission conflicts
    - Inconsistent with other admin policies that use is_admin() function

  2. Solution
    - Replace nested EXISTS query with is_admin() function
    - Simplify all policies to use consistent admin checking
    - Ensure admins can view and manage all applications

  3. Changes
    - Drop old SELECT policy
    - Create new SELECT policy using is_admin()
    - Drop old UPDATE policies
    - Create simplified admin UPDATE policy
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their own applications" ON importer_applications;
DROP POLICY IF EXISTS "Users can update their own pending applications" ON importer_applications;
DROP POLICY IF EXISTS "Admins can update any application" ON importer_applications;

-- Recreate SELECT policy with proper admin check
CREATE POLICY "Users can view their own applications"
  ON importer_applications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR is_admin());

-- Recreate UPDATE policies
CREATE POLICY "Users can update their own pending applications"
  ON importer_applications
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id AND status = 'pending')
  WITH CHECK (auth.uid() = user_id AND status = 'pending');

CREATE POLICY "Admins can update any application"
  ON importer_applications
  FOR UPDATE
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());
