/*
  # Seed listing images for TrustMarket GH
  
  Simple approach: insert images by matching listing titles
*/

INSERT INTO listing_images (listing_id, image_url, sort_order)
SELECT 
  listings.id,
  images.url,
  images.sort_order
FROM (
  SELECT 
    (SELECT id FROM listings WHERE title = 'iPhone 14 Pro Max 256GB' LIMIT 1) as listing_id,
    'https://images.pexels.com/photos/788946/pexels-photo-788946.jpeg?auto=compress&cs=tinysrgb&w=800' as url,
    0 as sort_order
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = 'iPhone 14 Pro Max 256GB' LIMIT 1), 'https://images.pexels.com/photos/1092644/pexels-photo-1092644.jpeg?auto=compress&cs=tinysrgb&w=800', 1
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = 'Toyota Corolla 2019' LIMIT 1), 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg?auto=compress&cs=tinysrgb&w=800', 0
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = 'Samsung 55" 4K Smart TV' LIMIT 1), 'https://images.pexels.com/photos/1201996/pexels-photo-1201996.jpeg?auto=compress&cs=tinysrgb&w=800', 0
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = '3 Bedroom House for Rent' LIMIT 1), 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800', 0
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = '3 Bedroom House for Rent' LIMIT 1), 'https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg?auto=compress&cs=tinysrgb&w=800', 1
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = 'MacBook Pro 16" M1' LIMIT 1), 'https://images.pexels.com/photos/18105/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=800', 0
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = 'Adidas Sneakers Collection' LIMIT 1), 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=800', 0
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = 'Apple AirPods Pro' LIMIT 1), 'https://images.pexels.com/photos/3825517/pexels-photo-3825517.jpeg?auto=compress&cs=tinysrgb&w=800', 0
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = 'Canon EOS R5 Camera' LIMIT 1), 'https://images.pexels.com/photos/606933/pexels-photo-606933.jpeg?auto=compress&cs=tinysrgb&w=800', 0
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = 'Canon EOS R5 Camera' LIMIT 1), 'https://images.pexels.com/photos/606931/pexels-photo-606931.jpeg?auto=compress&cs=tinysrgb&w=800', 1
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = 'HP Pavilion Laptop' LIMIT 1), 'https://images.pexels.com/photos/18105/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=800', 0
  UNION ALL
  SELECT (SELECT id FROM listings WHERE title = 'Gaming Monitor 144Hz' LIMIT 1), 'https://images.pexels.com/photos/87651/pexels-photo-87651.jpeg?auto=compress&cs=tinysrgb&w=800', 0
) images
CROSS JOIN listings
WHERE images.listing_id = listings.id
ON CONFLICT DO NOTHING;
