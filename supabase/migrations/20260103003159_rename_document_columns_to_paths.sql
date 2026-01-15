/*
  # Rename Document URL Columns to Path Columns

  ## Overview
  Updates the importer_applications table to store file paths instead of full URLs.
  This allows for more flexible URL generation (public vs signed) and better
  security control.

  ## Changes

  ### 1. Column Renames
  - Rename `id_document_url` to `id_document_path`
  - Rename `face_photo_url` to `face_photo_path`

  ## Migration Strategy
  - Use IF EXISTS checks to prevent errors on re-run
  - Preserve existing data during column rename
  - Column type remains TEXT as paths are strings

  ## Reasoning
  Storing paths instead of full URLs allows:
  - Generation of signed URLs for private access
  - Switching between public and private buckets without data migration
  - Consistent storage reference regardless of domain changes
*/

-- Rename id_document_url to id_document_path
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'id_document_url'
  ) THEN
    ALTER TABLE importer_applications 
      RENAME COLUMN id_document_url TO id_document_path;
  END IF;
END $$;

-- Rename face_photo_url to face_photo_path
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'importer_applications' AND column_name = 'face_photo_url'
  ) THEN
    ALTER TABLE importer_applications 
      RENAME COLUMN face_photo_url TO face_photo_path;
  END IF;
END $$;