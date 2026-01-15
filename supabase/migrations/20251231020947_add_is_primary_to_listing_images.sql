/*
  # Add is_primary field to listing_images table

  1. Changes
    - Add `is_primary` boolean field to listing_images table
    - Default is false
    - The first image (sort_order = 0) should be primary
  
  2. Purpose
    - Support identifying the main/primary image for each listing
    - Allows flexible designation of which image is the main display image
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listing_images' AND column_name = 'is_primary'
  ) THEN
    ALTER TABLE listing_images ADD COLUMN is_primary boolean DEFAULT false;
  END IF;
END $$;