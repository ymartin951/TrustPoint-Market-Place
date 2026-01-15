/*
  # Recreate Importer Storage Buckets with Correct Names

  ## Overview
  Removes old buckets and creates properly named storage buckets:
  - importer-id-documents: For ID card/document uploads
  - importer-face-photos: For face photo uploads

  ## Changes

  ### 1. Remove Old Buckets and Policies
  - Drop policies for old bucket names (importer-ids, importer-faces)
  - Delete old buckets if they exist

  ### 2. Create New Buckets
  - Create `importer-id-documents` bucket for ID documents
  - Create `importer-face-photos` bucket for face photos
  - Both buckets are private with 5MB file size limits

  ### 3. Security Policies
  - Only authenticated users can upload to their own folder
  - Users can read their own files; admins can read all files
  - Only admins can delete or update files

  ## Important Notes
  - This migration will not affect existing data in importer_applications table
  - Users will need to re-upload documents if any were stored in old buckets
  - All new uploads will use the correct bucket names
*/

-- Drop old policies for importer-ids bucket
DROP POLICY IF EXISTS "Users can upload own ID documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own IDs, admins view all" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can delete ID documents" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can update ID documents" ON storage.objects;

-- Drop old policies for importer-faces bucket
DROP POLICY IF EXISTS "Users can upload own face photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own faces, admins view all" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can delete face photos" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can update face photos" ON storage.objects;

-- Delete old buckets (this will also delete any files in them)
DELETE FROM storage.buckets WHERE id = 'importer-ids';
DELETE FROM storage.buckets WHERE id = 'importer-faces';

-- Create new storage bucket for importer ID documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'importer-id-documents',
  'importer-id-documents',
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

-- Create new storage bucket for importer face photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'importer-face-photos',
  'importer-face-photos',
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

-- Policies for importer-id-documents bucket

-- Policy: Users can upload ID documents to their own folder
CREATE POLICY "ID docs: users upload own"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'importer-id-documents' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can read their own files, admins can read all files
CREATE POLICY "ID docs: users read own, admins read all"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'importer-id-documents'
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
CREATE POLICY "ID docs: admins delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'importer-id-documents'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Policy: Only admins can update ID documents
CREATE POLICY "ID docs: admins update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'importer-id-documents'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Policies for importer-face-photos bucket

-- Policy: Users can upload face photos to their own folder
CREATE POLICY "Face photos: users upload own"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'importer-face-photos' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can read their own files, admins can read all files
CREATE POLICY "Face photos: users read own, admins read all"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'importer-face-photos'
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
CREATE POLICY "Face photos: admins delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'importer-face-photos'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Policy: Only admins can update face photos
CREATE POLICY "Face photos: admins update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'importer-face-photos'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);