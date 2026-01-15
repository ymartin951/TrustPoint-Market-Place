/*
  # Add "Already in Ghana" Feature to Listings

  ## Overview
  This migration adds support for sellers to mark listings as "Already in Ghana",
  helping buyers find imported goods that are physically available locally without
  international shipping delays.

  ## Changes
  1. New Column
     - `is_already_in_ghana` (boolean, default false)
     - Indicates if the item is physically present in Ghana and ready for local purchase
  
  ## Business Logic
  - Sellers can mark items as already in Ghana during listing creation/editing
  - Buyers can filter listings to show only items already in Ghana
  - Badge displayed on listing cards and detail pages for better visibility
  - Works together with other filters (category, verified importers, etc.)

  ## Security
  - Column is updatable by listing owners and admins (existing RLS policies apply)
  - No additional security concerns
*/

-- Add is_already_in_ghana column to listings table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'listings' AND column_name = 'is_already_in_ghana'
  ) THEN
    ALTER TABLE listings ADD COLUMN is_already_in_ghana boolean DEFAULT false NOT NULL;
  END IF;
END $$;
