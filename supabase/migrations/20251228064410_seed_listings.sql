/*
  # Seed sample listings for TrustMarket GH
*/

INSERT INTO listings (user_id, title, description, price_ghs, category, condition, region, city, status)
SELECT 
  u.id,
  data.title,
  data.description,
  data.price_ghs,
  data.category,
  data.condition,
  data.region,
  data.city,
  data.status
FROM (
  SELECT 
    (SELECT id FROM users WHERE email = 'kwame@trustmarket.com') as user_id_filter,
    'iPhone 14 Pro Max 256GB' as title,
    'Excellent condition iPhone 14 Pro Max in Deep Purple. Comes with original box, charger, and case. Battery health at 98%. No scratches or dents.' as description,
    8500 as price_ghs,
    'Mobile Phones' as category,
    'like_new' as condition,
    'Greater Accra' as region,
    'Accra' as city,
    'active' as status
  UNION ALL
  SELECT (SELECT id FROM users WHERE email = 'ama@trustmarket.com'), 'Toyota Corolla 2019', 'Clean Toyota Corolla 2019 model. Well maintained with full service history. AC working perfectly, new tires, and fresh paint.', 95000, 'Vehicles', 'good', 'Ashanti', 'Kumasi', 'active'
  UNION ALL
  SELECT (SELECT id FROM users WHERE email = 'kwame@trustmarket.com'), 'Samsung 55" 4K Smart TV', 'Brand new Samsung 55 inch 4K Smart TV. Still in box, never used. Got as a gift but already have a TV.', 4200, 'Electronics', 'new', 'Greater Accra', 'Tema', 'active'
  UNION ALL
  SELECT (SELECT id FROM users WHERE email = 'yaw@trustmarket.com'), '3 Bedroom House for Rent', 'Spacious 3 bedroom house in a quiet neighborhood. Modern kitchen, large compound, 24/7 security. Available immediately.', 2500, 'Real Estate', 'good', 'Greater Accra', 'East Legon', 'active'
  UNION ALL
  SELECT (SELECT id FROM users WHERE email = 'ama@trustmarket.com'), 'MacBook Pro 16" M1', 'MacBook Pro 16 inch with M1 Pro chip, 16GB RAM, 512GB SSD. Perfect for professionals. Comes with charger and case.', 12000, 'Computers & Laptops', 'like_new', 'Greater Accra', 'Accra', 'active'
  UNION ALL
  SELECT (SELECT id FROM users WHERE email = 'aba@trustmarket.com'), 'Adidas Sneakers Collection', 'Brand new Adidas sneakers, various sizes available (40-45). Multiple colors in stock. Original with tags.', 350, 'Fashion & Clothing', 'new', 'Ashanti', 'Kumasi', 'active'
  UNION ALL
  SELECT (SELECT id FROM users WHERE email = 'kofi@trustmarket.com'), 'Apple AirPods Pro', 'Apple AirPods Pro with active noise cancellation. Like new condition, comes with original charging case and box.', 1200, 'Electronics', 'like_new', 'Greater Accra', 'Accra', 'active'
  UNION ALL
  SELECT (SELECT id FROM users WHERE email = 'yaw@trustmarket.com'), 'Canon EOS R5 Camera', 'Professional mirrorless camera. Perfect for photography enthusiasts. Includes 2 lenses and all accessories.', 18000, 'Electronics', 'good', 'Greater Accra', 'Accra', 'active'
  UNION ALL
  SELECT (SELECT id FROM users WHERE email = 'kwame@trustmarket.com'), 'HP Pavilion Laptop', '15.6 inch HP Pavilion laptop, Intel i7, 16GB RAM, 512GB SSD. Very fast, good for gaming and work.', 3500, 'Computers & Laptops', 'good', 'Greater Accra', 'Accra', 'active'
  UNION ALL
  SELECT (SELECT id FROM users WHERE email = 'aba@trustmarket.com'), 'Gaming Monitor 144Hz', '27 inch gaming monitor with 144Hz refresh rate and 1ms response time. Perfect for competitive gaming. Minimal usage.', 2800, 'Electronics', 'like_new', 'Greater Accra', 'Accra', 'active'
) data
CROSS JOIN users u
WHERE u.id = data.user_id_filter
ON CONFLICT DO NOTHING
RETURNING id;
