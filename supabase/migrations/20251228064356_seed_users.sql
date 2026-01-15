/*
  # Seed sample users for TrustMarket GH
*/

INSERT INTO users (email, full_name, phone)
VALUES
  ('kwame@trustmarket.com', 'Kwame Mensah', '+233 24 123 4567'),
  ('ama@trustmarket.com', 'Ama Osei', '+233 54 987 6543'),
  ('yaw@trustmarket.com', 'Yaw Addo', '+233 55 456 7890'),
  ('aba@trustmarket.com', 'Aba Asante', '+233 20 321 0987'),
  ('kofi@trustmarket.com', 'Kofi Boateng', '+233 59 654 3210')
ON CONFLICT (email) DO NOTHING;
