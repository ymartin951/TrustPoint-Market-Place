/*
  # Add Performance Indexes for Listing Queries

  ## Description
  Adds database indexes to improve query performance for public listing feeds, 
  category browsing, and location-based searches.

  ## New Indexes
  1. `idx_listings_status` - Index on status column for filtering active listings
  2. `idx_listings_category` - Index on category column for category browsing
  3. `idx_listings_region` - Index on region column for location filtering
  4. `idx_listings_status_created` - Composite index on status + created_at for 
     efficient filtering and sorting of active listings
  5. `idx_listings_category_status` - Composite index for category + status filtering

  ## Performance Impact
  - Speeds up public listing feed queries (status = 'approved')
  - Improves category page load times
  - Accelerates region/location-based searches
  - Optimizes ORDER BY created_at DESC queries on filtered results

  ## Notes
  - All indexes use IF NOT EXISTS to prevent errors on reapplication
  - Indexes are on frequently queried columns based on app access patterns
*/

CREATE INDEX IF NOT EXISTS idx_listings_status 
  ON listings(status);

CREATE INDEX IF NOT EXISTS idx_listings_category 
  ON listings(category);

CREATE INDEX IF NOT EXISTS idx_listings_region 
  ON listings(region);

CREATE INDEX IF NOT EXISTS idx_listings_status_created 
  ON listings(status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_listings_category_status 
  ON listings(category, status);

CREATE INDEX IF NOT EXISTS idx_listings_user_status 
  ON listings(user_id, status);
