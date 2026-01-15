/*
  # Create Importer Applications Table

  1. New Tables
    - `importer_applications`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `business_name` (text) - Name of the import business
      - `description` (text) - How they import goods
      - `document_urls` (text array) - URLs to uploaded proof documents
      - `status` (text) - Application status: pending, approved, rejected
      - `admin_notes` (text) - Notes from admin (visible only to admins)
      - `reviewed_by` (uuid, foreign key to users) - Admin who reviewed
      - `reviewed_at` (timestamptz) - When application was reviewed
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Security
    - Enable RLS on `importer_applications` table
    - Users can view their own applications
    - Users can create applications
    - Only admins can approve/reject applications

  3. Indexes
    - Index on user_id for lookup
    - Index on status for admin queries
    - Index on created_at for sorting
*/

CREATE TABLE IF NOT EXISTS importer_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  description text NOT NULL,
  document_urls text[] DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_notes text,
  reviewed_by uuid REFERENCES users(id),
  reviewed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE importer_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own applications"
  ON importer_applications
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin'
  ));

CREATE POLICY "Users can create applications"
  ON importer_applications
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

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
  USING (EXISTS (
    SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin'
  ));

CREATE INDEX IF NOT EXISTS importer_applications_user_id_idx ON importer_applications(user_id);
CREATE INDEX IF NOT EXISTS importer_applications_status_idx ON importer_applications(status);
CREATE INDEX IF NOT EXISTS importer_applications_created_at_idx ON importer_applications(created_at DESC);
