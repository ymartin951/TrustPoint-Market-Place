/*
  # Create Storage Bucket for Importer Verification Documents

  ## Overview
  Creates a secure storage bucket for storing sensitive identity verification documents
  submitted by importer applicants. This includes ID cards/documents and face photos.

  ## Changes

  ### 1. Storage Bucket
  - Create `importer-verification` bucket
  - Set file size limits appropriate for documents and photos
  - Configure allowed MIME types for security

  ### 2. Security Policies
  - **Upload**: Only authenticated users can upload to their own folder (user_id)
  - **Read**: Users can only read their own files; admins can read all files
  - **Update/Delete**: Only admins can update/delete files for moderation

  ## File Structure
  Files stored as: `{user_id}/{document_type}_{timestamp}_{filename}`
  Examples:
  - `abc123/id_document_1704123456789_national_id.jpg`
  - `abc123/face_photo_1704123456789_selfie.jpg`

  ## Security Considerations
  - Documents contain sensitive PII and must be protected
  - Only applicant and admins can access documents
  - All access is logged by Supabase
  - Files are not publicly accessible
*/

-- Create storage bucket for importer verification documents
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'importer-verification',
  'importer-verification',
  false, -- Private bucket
  5242880, -- 5MB max file size
  ARRAY[
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/webp',
    'application/pdf'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Policy: Users can upload files to their own folder
CREATE POLICY "Users can upload own verification documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'importer-verification' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Policy: Users can read their own files, admins can read all files
CREATE POLICY "Users can view own documents, admins view all"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'importer-verification'
  AND (
    -- User can see their own files
    (storage.foldername(name))[1] = auth.uid()::text
    OR
    -- Admin can see all files
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
);

-- Policy: Only admins can delete verification documents
CREATE POLICY "Only admins can delete verification documents"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'importer-verification'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);

-- Policy: Only admins can update verification documents
CREATE POLICY "Only admins can update verification documents"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'importer-verification'
  AND EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'admin'
  )
);