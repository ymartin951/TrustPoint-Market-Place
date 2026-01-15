/*
  # Create Seller Verification Applications Table

  1. New Tables
    - `seller_verification_applications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references users.id)
      - `full_name` (text, required)
      - `phone` (text, required)
      - `id_type` (text enum, required)
      - `id_document_path` (text, required - storage path)
      - `face_photo_path` (text, required - storage path)
      - `status` (text enum: pending, approved, rejected)
      - `admin_note` (text, nullable)
      - `created_at` (timestamp)
      - `reviewed_at` (timestamp, nullable)
      - `reviewed_by` (uuid, nullable - references users.id)
  
  2. Security
    - Enable RLS
    - Users can create their own applications
    - Users can read their own applications
    - Admins can read all applications
    - Admins can update application status
  
  3. Constraints
    - Only one pending application per user at a time
    - Valid ID types enforced
*/

-- Create seller_verification_applications table
CREATE TABLE IF NOT EXISTS seller_verification_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  full_name text NOT NULL,
  phone text NOT NULL,
  id_type text NOT NULL CHECK (id_type IN ('National ID', 'Student ID', 'NHIS', 'Passport', 'Driver''s License')),
  id_document_path text NOT NULL,
  face_photo_path text NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note text,
  created_at timestamptz DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES users(id)
);

-- Create unique partial index: only one pending application per user
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_pending_seller_verification_per_user 
  ON seller_verification_applications(user_id) 
  WHERE status = 'pending';

-- Create indexes for admin queries
CREATE INDEX IF NOT EXISTS idx_seller_verifications_status ON seller_verification_applications(status);
CREATE INDEX IF NOT EXISTS idx_seller_verifications_user_id ON seller_verification_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_seller_verifications_created_at ON seller_verification_applications(created_at DESC);

-- Enable RLS
ALTER TABLE seller_verification_applications ENABLE ROW LEVEL SECURITY;

-- Policy: Users can insert their own applications
CREATE POLICY "Users can create seller verification applications"
  ON seller_verification_applications
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can view their own applications
CREATE POLICY "Users can view own seller verification applications"
  ON seller_verification_applications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Admins can view all applications
CREATE POLICY "Admins can view all seller verification applications"
  ON seller_verification_applications
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Policy: Admins can update applications
CREATE POLICY "Admins can update seller verification applications"
  ON seller_verification_applications
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );