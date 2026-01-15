/*
  # Create Storage Bucket for Importer Documents

  1. Storage Bucket
    - Create `importer-documents` bucket for verification documents
    - Public bucket for easy access by admins

  2. Security Policies
    - Authenticated users can upload their own documents
    - Anyone can view documents (for admin review)
    - Users can delete their own documents
    - Admins can delete any documents
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('importer-documents', 'importer-documents', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users can upload importer documents"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'importer-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Anyone can view importer documents"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'importer-documents');

CREATE POLICY "Users can delete their own importer documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'importer-documents' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

CREATE POLICY "Admins can delete any importer documents"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'importer-documents' AND
  EXISTS (
    SELECT 1 FROM users WHERE users.id = auth.uid() AND users.role = 'admin'
  )
);
