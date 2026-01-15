/*
  # Fix Anonymous User Browsing

  ## Problem
  Logged-out users cannot view listings or categories because all SELECT policies
  on the users table require authentication. When listings are fetched with a join
  to users table, the query fails for anonymous users.

  ## Solution
  Add a new RLS policy that allows anonymous (anon) users to view seller information
  for listings with approved/active/sold status. This enables public browsing while
  maintaining security.

  ## Changes
  1. Add SELECT policy on users table for anonymous users
     - Allows viewing seller profiles who have approved/active/sold listings
     - No authentication required (TO anon)
     - Matches the existing authenticated user policy

  ## Security
  - Anonymous users can ONLY view profiles of sellers with public listings
  - No access to user profiles without public listings
  - No write access for anonymous users
  - Maintains all existing security restrictions
*/

-- Allow anonymous users to view seller profiles with approved listings
CREATE POLICY "Anonymous users can view seller profiles with approved listings"
  ON users
  FOR SELECT
  TO anon
  USING (
    EXISTS (
      SELECT 1 FROM listings
      WHERE listings.user_id = users.id
      AND listings.status IN ('approved', 'active', 'sold')
    )
  );
