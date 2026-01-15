/*
  # Add Region and City/Town to Listings

  1. Overview
    - Add location fields to listings table for Ghana region filtering
    - Allow users to filter listings by region across the platform
    - Support both logged-in and anonymous users

  2. New Columns
    - `region` (TEXT, nullable): Ghana region where item is located
    - `city_town` (TEXT, nullable): Specific city or town within region

  3. Valid Regions
    - Greater Accra, Ashanti, Central, Eastern, Western, Western North
    - Volta, Oti, Northern, North East, Upper East, Upper West
    - Bono, Bono East, Ahafo, Savannah

  4. Changes
    - Add region column with CHECK constraint for valid values
    - Add city_town column (optional text field)
    - Add index on region for query performance
    - Existing listings keep NULL region (backward compatible)

  5. Notes
    - Region is nullable for existing listings
    - Will be required for new listings via frontend validation
    - Listings with NULL region appear in "All Regions" filter
*/

-- Add region column with valid Ghana regions
ALTER TABLE listings 
ADD COLUMN IF NOT EXISTS region TEXT,
ADD COLUMN IF NOT EXISTS city_town TEXT;

-- Add CHECK constraint for valid regions
ALTER TABLE listings
DROP CONSTRAINT IF EXISTS valid_region;

ALTER TABLE listings
ADD CONSTRAINT valid_region CHECK (
  region IS NULL OR region IN (
    'Greater Accra',
    'Ashanti',
    'Central',
    'Eastern',
    'Western',
    'Western North',
    'Volta',
    'Oti',
    'Northern',
    'North East',
    'Upper East',
    'Upper West',
    'Bono',
    'Bono East',
    'Ahafo',
    'Savannah'
  )
);

-- Add index for performance on region filtering
CREATE INDEX IF NOT EXISTS idx_listings_region ON listings(region);

-- Add index for combined filtering (status + region)
CREATE INDEX IF NOT EXISTS idx_listings_status_region ON listings(status, region);
