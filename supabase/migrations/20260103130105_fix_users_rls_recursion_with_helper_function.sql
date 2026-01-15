/*
  # Fix Users Table RLS Recursion Error

  1. Problem
    - The "Admins can read all user profiles" policy queries the users table from within a users table policy
    - This creates infinite recursion: SELECT users -> check policy -> SELECT users -> check policy -> ...
  
  2. Solution
    - Drop the recursive policy
    - Create a SECURITY DEFINER helper function that bypasses RLS
    - Recreate the admin policy using the helper function
  
  3. How It Works
    - SECURITY DEFINER functions run with the permissions of the function owner (bypassing RLS)
    - The helper function safely checks if auth.uid() has admin role
    - The policy uses this function instead of querying users directly
  
  4. Security
    - Helper function is read-only and only checks current user's role
    - Cannot be used to bypass security (only tells if YOU are admin)
    - Admins can read all users, regular users can only read themselves
*/

-- Drop the recursive policy
DROP POLICY IF EXISTS "Admins can read all user profiles" ON users;

-- Create a helper function to check if current user is admin
-- SECURITY DEFINER means it runs with owner permissions, bypassing RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM users
    WHERE id = auth.uid()
    AND role = 'admin'
  );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- Recreate the admin policy using the helper function (no recursion!)
CREATE POLICY "Admins can read all user profiles"
  ON users
  FOR SELECT
  TO authenticated
  USING (
    auth.uid() = id OR public.is_admin()
  );