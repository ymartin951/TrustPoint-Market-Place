/*
  # Add ID Verification to Importer Applications

  ## Overview
  Adds comprehensive ID verification requirements to the importer application process
  for enhanced security and trust. Admins can now review identity documents before
  approving importer applications.

  ## Changes

  ### 1. New Columns in importer_applications
  - `id_type` (text, required) - Type of ID document submitted
    * Valid values: National ID, Student ID, National Health Insurance, Passport, Driver's License
  - `id_document_url` (text, required) - URL to uploaded ID document (image or PDF)
  - `face_photo_url` (text, required) - URL to uploaded passport-sized face photo
  - `verification_notes` (text, optional) - Admin notes during review process
  - `reviewed_at` (timestamp, optional) - When the application was reviewed
  - `reviewed_by` (uuid, optional) - Which admin reviewed the application (FK to users.id)

  ## Security
  - CHECK constraint ensures only valid ID types are accepted
  - Foreign key constraint links reviewed_by to users table
  - Existing RLS policies continue to apply
  - Storage bucket policies will control document access separately

  ## Business Logic
  - All new applications must provide ID type and upload both documents
  - Existing applications without these fields remain valid (columns nullable for migration)
  - Admin can add verification notes when approving/rejecting
  - System tracks who reviewed and when for audit purposes
*/

-- Add ID verification columns to importer_applications
DO $$
BEGIN
  -- Add id_type column with CHECK constraint
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'id_type'
  ) THEN
    ALTER TABLE importer_applications 
      ADD COLUMN id_type TEXT CHECK (id_type IN (
        'National ID',
        'Student ID', 
        'National Health Insurance',
        'Passport',
        'Driver''s License'
      ));
  END IF;

  -- Add id_document_url column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'id_document_url'
  ) THEN
    ALTER TABLE importer_applications 
      ADD COLUMN id_document_url TEXT;
  END IF;

  -- Add face_photo_url column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'face_photo_url'
  ) THEN
    ALTER TABLE importer_applications 
      ADD COLUMN face_photo_url TEXT;
  END IF;

  -- Add verification_notes column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'verification_notes'
  ) THEN
    ALTER TABLE importer_applications 
      ADD COLUMN verification_notes TEXT;
  END IF;

  -- Add reviewed_at column
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'reviewed_at'
  ) THEN
    ALTER TABLE importer_applications 
      ADD COLUMN reviewed_at TIMESTAMPTZ;
  END IF;

  -- Add reviewed_by column with foreign key
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'reviewed_by'
  ) THEN
    ALTER TABLE importer_applications 
      ADD COLUMN reviewed_by UUID REFERENCES users(id);
  END IF;
END $$;

-- Create index for faster lookups on reviewed_by
CREATE INDEX IF NOT EXISTS idx_importer_applications_reviewed_by 
  ON importer_applications(reviewed_by);

-- Create index for faster lookups on id_type
CREATE INDEX IF NOT EXISTS idx_importer_applications_id_type 
  ON importer_applications(id_type);