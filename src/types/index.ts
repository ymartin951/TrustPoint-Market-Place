export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: 'user' | 'admin';
  is_disabled: boolean;
  is_verified_importer?: boolean;
  importer_status?: 'none' | 'pending' | 'approved' | 'rejected';
  verified_importer_at?: string;
  is_verified_seller?: boolean;
  seller_verification_status?: 'none' | 'pending' | 'approved' | 'rejected';
  seller_verified_at?: string;
  created_at: string;
}

export interface ListingImage {
  id: string;
  listing_id: string;
  image_url: string;
  sort_order: number;
  created_at: string;
}

export interface Listing {
  id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: 'new' | 'like-new' | 'good' | 'fair';
  region?: string;
  city_town?: string;
  images: string[];
  created_at: string;
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'sold' | 'paused' | 'suspended';
  is_already_in_ghana?: boolean;
  user?: User;
}

export interface Message {
  id: string;
  listing_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  read: boolean;
}

export { GHANA_REGIONS } from '../data/regions';

export const CATEGORIES = [
  'Electronics',
  'Fashion & Clothing',
  'Home & Furniture',
  'Vehicles',
  'Real Estate',
  'Mobile Phones',
  'Computers & Laptops',
  'Health & Beauty',
  'Sports & Outdoors',
  'Books & Education',
  'Toys & Kids',
  'Services',
  'Agriculture',
  'Others',
];

export const CONDITIONS = [
  { value: 'new', label: 'Brand New' },
  { value: 'like-new', label: 'Like New' },
  { value: 'good', label: 'Good' },
  { value: 'fair', label: 'Fair' },
] as const;

export interface Report {
  id: string;
  reporter_user_id: string;
  listing_id: string;
  reason: 'spam' | 'fraud' | 'inappropriate' | 'duplicate' | 'other';
  details?: string;
  status: 'open' | 'closed';
  created_at: string;
  updated_at: string;
  closed_by_admin_id?: string;
  closed_at?: string;
  reporter?: User;
  listing?: Listing;
}
