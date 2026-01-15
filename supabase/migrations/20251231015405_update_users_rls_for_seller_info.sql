/*
  # Update users table RLS to allow viewing seller information

  1. Changes
    - Drop existing restrictive SELECT policy
    - Add new policy allowing authenticated users to view all user profiles
    - This allows buyers to see seller contact information on listings
  
  2. Security
    - Users can view any user profile (needed for seller contact info)
    - Users can still only update their own profile
*/

DROP POLICY IF EXISTS "Users can read their own profile" ON users;

CREATE POLICY "Authenticated users can view all profiles"
  ON users
  FOR SELECT
  TO authenticated
  USING (true);