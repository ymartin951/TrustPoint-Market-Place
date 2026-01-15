/*
  # Update Admin Policies and Helper Functions

  1. Helper Functions
    - is_admin() - Check if current user is admin
  
  2. Updated RLS Policies
    - Users table: Allow admins to view/manage all users
    - Listings table: Allow admins to manage all listings
  
  3. Triggers
    - Auto-update updated_at timestamps
*/

-- ==============================================================================
-- 1. CREATE HELPER FUNCTION
-- ==============================================================================

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM users
    WHERE id = auth.uid()
    AND role = 'admin'
    AND is_disabled = false
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 2. UPDATE RLS POLICIES - USERS TABLE
-- ==============================================================================

DROP POLICY IF EXISTS "Users can view seller profiles with active listings" ON users;
DROP POLICY IF EXISTS "Users can view seller profiles" ON users;
DROP POLICY IF EXISTS "Users can view profiles of message contacts" ON users;
DROP POLICY IF EXISTS "Users can view message contacts" ON users;
DROP POLICY IF EXISTS "Users can view their own profile" ON users;
DROP POLICY IF EXISTS "Admins can view all users" ON users;
DROP POLICY IF EXISTS "Admins can manage users" ON users;

CREATE POLICY "Users can view their own profile"
  ON users FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can view seller profiles"
  ON users FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM listings
      WHERE listings.user_id = users.id
      AND listings.status IN ('approved', 'active', 'sold')
    )
  );

CREATE POLICY "Users can view message contacts"
  ON users FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM messages
      WHERE (messages.sender_user_id = users.id AND messages.receiver_user_id = auth.uid())
         OR (messages.receiver_user_id = users.id AND messages.sender_user_id = auth.uid())
    )
  );

CREATE POLICY "Admins can view all users"
  ON users FOR SELECT TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can manage users"
  ON users FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- ==============================================================================
-- 3. UPDATE RLS POLICIES - LISTINGS TABLE
-- ==============================================================================

DROP POLICY IF EXISTS "Anyone can view active listings" ON listings;
DROP POLICY IF EXISTS "Anyone can view approved listings" ON listings;
DROP POLICY IF EXISTS "Authenticated users can create listings" ON listings;
DROP POLICY IF EXISTS "Active users can create listings" ON listings;
DROP POLICY IF EXISTS "Admins can manage all listings" ON listings;
DROP POLICY IF EXISTS "Admins can delete any listing" ON listings;

CREATE POLICY "Anyone can view approved listings"
  ON listings FOR SELECT
  USING (
    status IN ('approved', 'active', 'sold') 
    OR auth.uid() = user_id 
    OR is_admin()
  );

CREATE POLICY "Active users can create listings"
  ON listings FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id 
    AND NOT EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND is_disabled = true
    )
  );

CREATE POLICY "Admins can manage all listings"
  ON listings FOR UPDATE TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

CREATE POLICY "Admins can delete any listing"
  ON listings FOR DELETE TO authenticated
  USING (is_admin());

-- ==============================================================================
-- 4. TRIGGERS FOR TIMESTAMPS
-- ==============================================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_reports_updated_at ON reports;
CREATE TRIGGER update_reports_updated_at
  BEFORE UPDATE ON reports
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_listings_updated_at ON listings;
CREATE TRIGGER update_listings_updated_at
  BEFORE UPDATE ON listings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();