/*
  # Create Correct Storage Buckets for Importer Verification

  ## Overview
  Creates two separate storage buckets for importer verification documents:
  - importer-ids: For ID card/document uploads
  - importer-faces: For passport-sized face photo uploads

  This replaces the previous single bucket approach with a more organized structure.

  ## Changes

  ### 1. Storage Buckets
  - Create `importer-ids` bucket for ID documents
  - Create `importer-faces` bucket for face photos
  - Both buckets are private with 5MB file size limits
  - Appropriate MIME types configured for security

  ### 2. Security Policies
  - **Upload**: Only authenticated users can upload to their own folder (user_id)
  - **Read**: Users can only read their own files; admins can read all files
  - **Delete**: Only admins can delete files for moderation
  - **Update**: Only admins can update files

  ## File Structure
  Files stored as: `{user_id}/{document_type}_{timestamp}.{extension}`
  Examples:
  - `abc123/id_document_1704123456789.jpg`
  - `abc123/face_photo_1704123456789.jpg`

  ## Security Considerations
  - Documents contain sensitive PII and must be protected
  - Only applicant and admins can access documents
  - All access is logged by Supabase
  - Files are not publicly accessible - signed URLs must be used
*/

-- Create storage bucket for importer ID documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'importer-ids',
  'importer-ids',
  false,
  5242880,
  ARRAY[
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/webp',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Create storage bucket for importer face photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'importer-faces',
  'importer-faces',
  false,
  5242880,
  ARRAY[
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/webp'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Policies for importer-ids bucket

-- Policy: Users can upload ID documents to their own folder
CREATE POLICY "Users can upload own ID documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'importer-ids' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can read their own files, admins can read all files
CREATE POLICY "Users can view own IDs, admins view all"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'importer-ids'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
);

-- Policy: Only admins can delete ID documents
CREATE POLICY "Only admins can delete ID documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'importer-ids'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Policy: Only admins can update ID documents
CREATE POLICY "Only admins can update ID documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'importer-ids'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Policies for importer-faces bucket

-- Policy: Users can upload face photos to their own folder
CREATE POLICY "Users can upload own face photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'importer-faces' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can read their own files, admins can read all files
CREATE POLICY "Users can view own faces, admins view all"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'importer-faces'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
);

-- Policy: Only admins can delete face photos
CREATE POLICY "Only admins can delete face photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'importer-faces'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Policy: Only admins can update face photos
CREATE POLICY "Only admins can update face photos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'importer-faces'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);