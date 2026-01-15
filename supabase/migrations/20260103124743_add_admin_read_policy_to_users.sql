/*
  # Add Admin Read Policy to Users Table

  1. Changes
    - Add SELECT policy for admin users to read all user profiles
  
  2. Purpose
    - Allow admins to view user data when reviewing applications
    - Required for admin pages that need to display user information
    - Specifically needed for seller verification applications admin page
  
  3. Security
    - Only users with role='admin' can read all users
    - Regular users can still only read their own profile
*/

-- Policy: Admins can read all user profiles
CREATE POLICY "Admins can read all user profiles"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users AS admin_check
      WHERE admin_check.id = auth.uid()
      AND admin_check.role = 'admin'
    )
  );