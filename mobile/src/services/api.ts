import { supabase } from './supabase';
import type { Listing, Message, Conversation, Report, SupportTicket, Notification } from '../types';

// Listings API
export const listingsApi = {
  async getAll(filters?: { category?: string; region?: string; search?: string }) {
    let query = supabase
      .from('listings')
      .select(`
        *,
        user:users(*),
        listing_images(image_url, sort_order)
      `)
      .in('status', ['approved', 'active'])
      .eq('is_hidden', false)
      .eq('is_removed', false)
      .order('created_at', { ascending: false });

    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    if (filters?.region) {
      query = query.eq('region', filters.region);
    }

    if (filters?.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;

    return data?.map(listing => ({
      ...listing,
      images: listing.listing_images?.sort((a: any, b: any) => a.sort_order - b.sort_order).map((img: any) => img.image_url) || [],
    })) as Listing[];
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from('listings')
      .select(`
        *,
        user:users(*),
        listing_images(image_url, sort_order)
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    return {
      ...data,
      images: data.listing_images?.sort((a: any, b: any) => a.sort_order - b.sort_order).map((img: any) => img.image_url) || [],
    } as Listing;
  },

  async getMyListings(userId: string) {
    const { data, error } = await supabase
      .from('listings')
      .select(`
        *,
        listing_images(image_url, sort_order)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    return data?.map(listing => ({
      ...listing,
      images: listing.listing_images?.sort((a: any, b: any) => a.sort_order - b.sort_order).map((img: any) => img.image_url) || [],
    })) as Listing[];
  },

  async create(listing: Partial<Listing>, images: string[]) {
    const { data, error } = await supabase
      .from('listings')
      .insert({
        ...listing,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;

    // Insert images
    if (images.length > 0) {
      const imageRecords = images.map((url, index) => ({
        listing_id: data.id,
        image_url: url,
        sort_order: index,
      }));

      const { error: imgError } = await supabase
        .from('listing_images')
        .insert(imageRecords);

      if (imgError) throw imgError;
    }

    return data as Listing;
  },

  async update(id: string, updates: Partial<Listing>) {
    const { data, error } = await supabase
      .from('listings')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Listing;
  },

  async delete(id: string) {
    const { error } = await supabase
      .from('listings')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },
};

// Messages API
export const messagesApi = {
  async getConversations(userId: string): Promise<Conversation[]> {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:users!sender_id(*),
        recipient:users!recipient_id(*),
        listing:listings(*)
      `)
      .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Group by conversation
    const conversationsMap = new Map<string, Conversation>();

    data?.forEach((msg: any) => {
      const key = msg.listing_id;
      const otherUser = msg.sender_id === userId ? msg.recipient : msg.sender;

      if (!conversationsMap.has(key)) {
        conversationsMap.set(key, {
          listing_id: msg.listing_id,
          other_user_id: otherUser.id,
          other_user_name: otherUser.full_name,
          last_message: msg.message,
          last_message_at: msg.created_at,
          unread_count: msg.recipient_id === userId && !msg.is_read ? 1 : 0,
          listing_title: msg.listing?.title || '',
          listing_image: null,
        });
      } else {
        const conv = conversationsMap.get(key)!;
        if (msg.recipient_id === userId && !msg.is_read) {
          conv.unread_count++;
        }
      }
    });

    return Array.from(conversationsMap.values());
  },

  async getMessages(listingId: string, userId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:users!sender_id(*),
        recipient:users!recipient_id(*)
      `)
      .eq('listing_id', listingId)
      .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data as Message[];
  },

  async send(message: Partial<Message>) {
    const { data, error } = await supabase
      .from('messages')
      .insert(message)
      .select()
      .single();

    if (error) throw error;
    return data as Message;
  },

  async markAsRead(messageIds: string[]) {
    const { error } = await supabase
      .from('messages')
      .update({ is_read: true, read_at: new Date().toISOString() })
      .in('id', messageIds);

    if (error) throw error;
  },

  subscribeToMessages(listingId: string, callback: (message: Message) => void) {
    return supabase
      .channel(`messages:${listingId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `listing_id=eq.${listingId}`,
        },
        (payload) => callback(payload.new as Message)
      )
      .subscribe();
  },
};

// Reports API
export const reportsApi = {
  async create(report: Partial<Report>) {
    const { data, error } = await supabase
      .from('listing_reports')
      .insert({
        ...report,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    return data as Report;
  },

  async getAll() {
    const { data, error } = await supabase
      .from('listing_reports')
      .select(`
        *,
        listing:listings(*),
        reporter:users(*)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Report[];
  },
};

// Support Tickets API
export const supportApi = {
  async create(ticket: Partial<SupportTicket>) {
    const { data, error } = await supabase
      .from('support_tickets')
      .insert({
        ...ticket,
        status: 'open',
      })
      .select()
      .single();

    if (error) throw error;
    return data as SupportTicket;
  },

  async getAll() {
    const { data, error } = await supabase
      .from('support_tickets')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as SupportTicket[];
  },
};

// Notifications API
export const notificationsApi = {
  async getAll(userId: string) {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Notification[];
  },

  async markAsRead(notificationIds: string[]) {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .in('id', notificationIds);

    if (error) throw error;
  },

  subscribeToNotifications(userId: string, callback: (notification: Notification) => void) {
    return supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => callback(payload.new as Notification)
      )
      .subscribe();
  },
};
