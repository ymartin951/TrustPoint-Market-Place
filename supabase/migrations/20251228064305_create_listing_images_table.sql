/*
  # Create listing_images table

  1. New Tables
    - `listing_images`
      - `id` (uuid, primary key)
      - `listing_id` (uuid, foreign key to listings)
      - `image_url` (text)
      - `sort_order` (int)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on `listing_images` table
    - Images inherit visibility from listings
    
  3. Indexes
    - Index on listing_id for efficient querying
    - Composite index on (listing_id, sort_order) for ordering
*/

CREATE TABLE IF NOT EXISTS listing_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE listing_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view images for active listings"
  ON listing_images
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM listings
      WHERE listings.id = listing_images.listing_id
      AND (listings.status = 'active' OR auth.uid() = listings.user_id)
    )
  );

CREATE POLICY "Users can create images for their listings"
  ON listing_images
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM listings
      WHERE listings.id = listing_images.listing_id
      AND listings.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete images from their listings"
  ON listing_images
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM listings
      WHERE listings.id = listing_images.listing_id
      AND listings.user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS listing_images_listing_id_idx ON listing_images(listing_id);
CREATE INDEX IF NOT EXISTS listing_images_order_idx ON listing_images(listing_id, sort_order);
