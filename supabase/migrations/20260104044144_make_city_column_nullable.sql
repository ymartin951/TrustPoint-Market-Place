/*
  # Make city column nullable for backward compatibility

  1. Overview
    - Remove NOT NULL constraint from old `city` column
    - This allows new listings to use `city_town` without breaking
    - Existing listings with `city` values remain unchanged

  2. Changes
    - ALTER TABLE listings: Make `city` nullable
    - Allows gradual migration from `city` to `city_town`

  3. Rationale
    - New listings use `region` (required) and `city_town` (optional)
    - Old listings have `city` values that should be preserved
    - Making `city` nullable prevents constraint violations during creation

  4. Migration Path
    - New listings: use `city_town` field
    - Old listings: keep `city` values
    - Both columns coexist for backward compatibility
*/

-- Make the old city column nullable
ALTER TABLE listings 
ALTER COLUMN city DROP NOT NULL;
