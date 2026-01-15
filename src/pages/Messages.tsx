import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Loader2, Clock, ExternalLink } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useRelativeTime } from '../hooks/useRelativeTime';
import { formatConversationTime } from '../lib/timeUtils';

interface MessageThread {
  listing_id: string;
  listing_title: string;
  other_user_id: string;
  other_user_name: string;
  last_message: string;
  last_message_time: string;
  unread_count: number;
  is_seller: boolean;
}

export function Messages() {
  const { user } = useAuth();
  const now = useRelativeTime(60000);
  const [threads, setThreads] = useState<MessageThread[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchMessageThreads();
    }
  }, [user]);

  const fetchMessageThreads = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const { data: messagesData, error: messagesError } = await supabase
        .from('messages')
        .select(`
          id,
          listing_id,
          sender_user_id,
          receiver_user_id,
          body,
          read,
          created_at,
          listing:listings(id, title, user_id),
          sender:users!messages_sender_user_id_fkey(id, full_name),
          receiver:users!messages_receiver_user_id_fkey(id, full_name)
        `)
        .or(`sender_user_id.eq.${user.id},receiver_user_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (messagesError) throw messagesError;

      const threadMap = new Map<string, MessageThread>();

      for (const message of messagesData || []) {
        const isUserSender = message.sender_user_id === user.id;
        const otherUserId = isUserSender ? message.receiver_user_id : message.sender_user_id;
        const otherUserName = isUserSender
          ? message.receiver?.full_name
          : message.sender?.full_name;

        const threadKey = `${message.listing_id}-${otherUserId}`;
        const isSeller = message.listing?.user_id === user.id;

        if (!threadMap.has(threadKey)) {
          const { data: unreadData } = await supabase
            .from('messages')
            .select('id', { count: 'exact', head: true })
            .eq('listing_id', message.listing_id)
            .eq('receiver_user_id', user.id)
            .eq('sender_user_id', otherUserId)
            .eq('read', false);

          threadMap.set(threadKey, {
            listing_id: message.listing_id,
            listing_title: message.listing?.title || 'Unknown Listing',
            other_user_id: otherUserId,
            other_user_name: otherUserName || 'Unknown User',
            last_message: message.body,
            last_message_time: message.created_at,
            unread_count: unreadData?.length || 0,
            is_seller: isSeller,
          });
        }
      }

      setThreads(Array.from(threadMap.values()));
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Please log in</h2>
          <p className="text-gray-600 mb-4">You need to be logged in to view messages</p>
          <Link
            to="/login"
            className="inline-block bg-brand-gold-500 text-white px-6 py-2 rounded-lg hover:bg-brand-gold-600 transition"
          >
            Log In
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchMessageThreads}
            className="text-brand-gold-500 hover:text-brand-teal-700 font-medium"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Messages</h1>
          <p className="text-gray-600">View and manage your conversations</p>
        </div>

        {threads.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No messages yet</h3>
            <p className="text-gray-600 mb-4">
              When you message a seller or receive messages from buyers, they'll appear here
            </p>
            <Link
              to="/"
              className="inline-block bg-brand-gold-500 text-white px-6 py-2 rounded-lg hover:bg-brand-gold-600 transition"
            >
              Browse Listings
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="divide-y divide-gray-200">
              {threads.map((thread) => (
                <Link
                  key={`${thread.listing_id}-${thread.other_user_id}`}
                  to={`/listing/${thread.listing_id}`}
                  className="block hover:bg-gray-50 transition"
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900 truncate">
                            {thread.listing_title}
                          </h3>
                          <ExternalLink className="h-3 w-3 text-gray-400 flex-shrink-0" />
                        </div>
                        <p className="text-sm text-gray-600">
                          {thread.is_seller ? 'Buyer: ' : 'Seller: '}
                          <span className="font-medium">{thread.other_user_name}</span>
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 ml-4">
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatConversationTime(thread.last_message_time, now)}
                        </div>
                        {thread.unread_count > 0 && (
                          <span className="bg-brand-gold-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                            {thread.unread_count}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 line-clamp-2">{thread.last_message}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
