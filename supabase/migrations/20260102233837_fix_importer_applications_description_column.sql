/*
  # Fix Importer Applications Description Column

  ## Overview
  The importer_applications table has a legacy `description` column that is NOT NULL,
  but the new application form uses more specific fields (products_imported, business_location, etc.).
  This migration handles the description column to prevent constraint violations.

  ## Changes
  1. Make description column nullable and set a default empty string
  2. Backfill existing NULL values with empty string
  3. The column remains for backward compatibility but is no longer required

  ## Business Logic
  - The description field is now optional since we have more specific fields:
    - products_imported (what they import)
    - business_location (where they operate)
    - country_of_import (where they import from)
  - New applications can optionally populate description
  - Existing applications with NULL description are backfilled with empty string
*/

-- First, backfill any existing NULL values with empty string
UPDATE importer_applications
SET description = ''
WHERE description IS NULL;

-- Now make the column nullable and set default
DO $$
BEGIN
  -- Drop the NOT NULL constraint if it exists
  ALTER TABLE importer_applications 
    ALTER COLUMN description DROP NOT NULL;
  
  -- Set default value
  ALTER TABLE importer_applications 
    ALTER COLUMN description SET DEFAULT '';
EXCEPTION
  WHEN undefined_column THEN
    -- Column doesn't exist, that's fine
    NULL;
  WHEN others THEN
    -- Log error but don't fail
    RAISE NOTICE 'Could not modify description column: %', SQLERRM;
END $$;
