/*
  # Create Seller Verification Storage Bucket

  1. New Storage Bucket
    - `seller-verification-docs`
      - Stores ID documents and face photos for seller verification
      - Private access (not public)
  
  2. Security Policies
    - Users can upload their own documents (path must start with their user_id)
    - Users can view their own documents
    - Admins can view all documents
    - No public access
  
  3. File Structure
    - {user_id}/id-document-{timestamp}.{ext}
    - {user_id}/face-photo-{timestamp}.{ext}
*/

-- Create storage bucket for seller verification documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'seller-verification-docs',
  'seller-verification-docs',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/jpg', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

-- Policy: Users can upload their own documents
CREATE POLICY "Users can upload own seller verification documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'seller-verification-docs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy: Users can view their own documents
CREATE POLICY "Users can view own seller verification documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'seller-verification-docs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Policy: Admins can view all seller verification documents
CREATE POLICY "Admins can view all seller verification documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'seller-verification-docs'
    AND EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Policy: Users can update/delete their own documents (for re-uploads)
CREATE POLICY "Users can update own seller verification documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'seller-verification-docs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can delete own seller verification documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'seller-verification-docs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );