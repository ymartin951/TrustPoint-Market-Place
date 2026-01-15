export interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: 'user' | 'admin';
  is_verified_seller: boolean;
  is_verified_importer: boolean;
  importer_company_name: string | null;
  created_at: string;
}

export interface Listing {
  id: string;
  user_id: string;
  title: string;
  description: string;
  price_ghs: number;
  category: string;
  condition: 'new' | 'used' | 'refurbished';
  region: string | null;
  city_town: string | null;
  is_already_in_ghana: boolean;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  is_hidden: boolean;
  is_removed: boolean;
  created_at: string;
  updated_at: string;
  images?: string[];
  user?: User;
}

export interface Message {
  id: string;
  listing_id: string;
  sender_id: string;
  recipient_id: string;
  message: string;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
  sender?: User;
  recipient?: User;
  listing?: Listing;
}

export interface Conversation {
  listing_id: string;
  other_user_id: string;
  other_user_name: string;
  last_message: string;
  last_message_at: string;
  unread_count: number;
  listing_title: string;
  listing_image: string | null;
  is_online?: boolean;
}

export interface Report {
  id: string;
  listing_id: string;
  reporter_id: string | null;
  reporter_contact: string | null;
  reason: string;
  description: string;
  status: 'pending' | 'under_review' | 'resolved' | 'dismissed';
  admin_notes: string | null;
  created_at: string;
  listing?: Listing;
  reporter?: User;
}

export interface SupportTicket {
  id: string;
  user_id: string | null;
  name: string;
  contact: string;
  category: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  admin_notes: string | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  related_id: string | null;
  is_read: boolean;
  created_at: string;
}

export type Category =
  | 'Electronics'
  | 'Fashion'
  | 'Home & Garden'
  | 'Vehicles'
  | 'Sports'
  | 'Health & Beauty'
  | 'Toys & Games'
  | 'Books'
  | 'Other';

export const CATEGORIES: Category[] = [
  'Electronics',
  'Fashion',
  'Home & Garden',
  'Vehicles',
  'Sports',
  'Health & Beauty',
  'Toys & Games',
  'Books',
  'Other',
];
