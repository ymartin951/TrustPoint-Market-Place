/*
  # Consolidate Importer Documents Storage to Single Bucket (v2)

  ## Overview
  Creates a single storage bucket "importer-documents" with organized subfolders
  to eliminate bucket name confusion and simplify document management.

  ## Bucket Structure
  - importer-documents/
    - id-documents/{userId}/{applicationId}/{file}
    - face-photos/{userId}/{applicationId}/{file}

  ## Changes

  ### 1. Remove Old Buckets
  - Delete all files from old buckets first
  - Drop all policies for old buckets
  - Delete old buckets

  ### 2. Create New Consolidated Bucket
  - Create single "importer-documents" bucket
  - Private bucket with 5MB file size limit
  - Supports images (JPG, PNG, WebP) and PDFs

  ### 3. Security Policies
  - **Upload**: Only authenticated users can upload to their own user folder
  - **Read**: Users can read their own files; admins can read all files
  - **Delete**: Only admins can delete files
  - **Update**: Only admins can update files

  ## Important Notes
  - This will delete all existing uploaded documents
  - Users will need to re-upload their verification documents
  - New uploads will use the correct bucket structure
*/

-- Delete all files from old buckets first
DELETE FROM storage.objects WHERE bucket_id IN (
  'importer-id-documents',
  'importer-face-photos',
  'importer-ids',
  'importer-faces',
  'importer-verification'
);

-- Drop all old policies from previous bucket attempts
DROP POLICY IF EXISTS "ID docs: users upload own" ON storage.objects;
DROP POLICY IF EXISTS "ID docs: users read own, admins read all" ON storage.objects;
DROP POLICY IF EXISTS "ID docs: admins delete" ON storage.objects;
DROP POLICY IF EXISTS "ID docs: admins update" ON storage.objects;
DROP POLICY IF EXISTS "Face photos: users upload own" ON storage.objects;
DROP POLICY IF EXISTS "Face photos: users read own, admins read all" ON storage.objects;
DROP POLICY IF EXISTS "Face photos: admins delete" ON storage.objects;
DROP POLICY IF EXISTS "Face photos: admins update" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own ID documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own IDs, admins view all" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can delete ID documents" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can update ID documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own face photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can view own faces, admins view all" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can delete face photos" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can update face photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own face photos v2" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can delete face photos v2" ON storage.objects;
DROP POLICY IF EXISTS "Only admins can update face photos v2" ON storage.objects;

-- Delete all old buckets
DELETE FROM storage.buckets WHERE id IN (
  'importer-id-documents',
  'importer-face-photos',
  'importer-ids',
  'importer-faces',
  'importer-verification'
);

-- Create single consolidated bucket for all importer documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'importer-documents',
  'importer-documents',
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

-- Policy: Users can upload documents to their own user folder
-- Folder structure: subfolder/userId/applicationId/file
-- So (storage.foldername(name))[2] = userId
CREATE POLICY "Importer docs: users upload own"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'importer-documents' 
  AND (storage.foldername(name))[2] = auth.uid()::text
);

-- Policy: Users can read their own files, admins can read all files
CREATE POLICY "Importer docs: users read own, admins read all"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'importer-documents'
  AND (
    (storage.foldername(name))[2] = auth.uid()::text
    OR
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
);

-- Policy: Only admins can delete documents
CREATE POLICY "Importer docs: admins delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'importer-documents'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Policy: Only admins can update documents
CREATE POLICY "Importer docs: admins update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'importer-documents'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);