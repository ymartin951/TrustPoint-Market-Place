import { useState, useEffect, useRef } from 'react';
import { Send, Loader2, Wifi, WifiOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useRelativeTime } from '../hooks/useRelativeTime';
import { formatMessageTime } from '../lib/timeUtils';
import type { RealtimeChannel } from '@supabase/supabase-js';

interface Message {
  id: string;
  listing_id: string;
  sender_user_id: string;
  receiver_user_id: string;
  body: string;
  read: boolean;
  created_at: string;
  delivered_at?: string | null;
  seen_at?: string | null;
  sender?: {
    id: string;
    full_name: string;
  };
  optimistic?: boolean;
}

interface MessageBoxProps {
  listingId: string;
  sellerId: string;
  sellerName: string;
  listingTitle: string;
}

export function MessageBox({ listingId, sellerId, sellerName, listingTitle }: MessageBoxProps) {
  const { user } = useAuth();
  const now = useRelativeTime(60000);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [isOtherUserTyping, setIsOtherUserTyping] = useState(false);
  const [isOtherUserOnline, setIsOtherUserOnline] = useState(false);
  const [otherUserLastSeen, setOtherUserLastSeen] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastFetchTimeRef = useRef<Date>(new Date());
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const typingDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const lastTypingEmitRef = useRef<Date>(new Date(0));
  const typingStopTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSeenUpdateRef = useRef<Date>(new Date(0));
  const receiptsMarkedRef = useRef(false);

  const isSeller = user?.id === sellerId;

  // Determine the other user - for sellers, we'll detect from messages
  const [otherUserId, setOtherUserId] = useState<string | null>(isSeller ? null : sellerId);
  const conversationId = `${listingId}-${user?.id}-${sellerId}`;

  useEffect(() => {
    if (user) {
      fetchMessages();
      setupRealtimeSubscription();

      return () => {
        cleanupSubscription();
      };
    }
  }, [user, listingId, sellerId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (messages.length > 0 && user) {
      markMessagesDelivered();
    }
  }, [messages]);

  useEffect(() => {
    if (user && otherUserId) {
      markMessagesSeen();
      fetchOtherUserLastSeen();
    }
  }, [user, listingId, otherUserId]);

  useEffect(() => {
    if (!user) return;

    updateMyLastSeen();

    const heartbeatInterval = setInterval(() => {
      updateMyLastSeen();
    }, 60000);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        updateMyLastSeen();
      }
    };

    const handleBeforeUnload = () => {
      updateMyLastSeen();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(heartbeatInterval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [user]);

  const scrollToBottom = () => {
    if (messagesEndRef.current) {
      const container = messagesEndRef.current.parentElement;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }
  };

  const fetchMessages = async (isPolling = false) => {
    if (!user) return;

    try {
      if (!isPolling) {
        setLoading(true);
      }

      const query = isSeller
        ? supabase
            .from('messages')
            .select(`
              id,
              listing_id,
              sender_user_id,
              receiver_user_id,
              body,
              read,
              created_at,
              delivered_at,
              seen_at,
              sender:users!messages_sender_user_id_fkey(id, full_name)
            `)
            .eq('listing_id', listingId)
            .or(`sender_user_id.eq.${user.id},receiver_user_id.eq.${user.id}`)
        : supabase
            .from('messages')
            .select(`
              id,
              listing_id,
              sender_user_id,
              receiver_user_id,
              body,
              read,
              created_at,
              delivered_at,
              seen_at,
              sender:users!messages_sender_user_id_fkey(id, full_name)
            `)
            .eq('listing_id', listingId)
            .or(`and(sender_user_id.eq.${user.id},receiver_user_id.eq.${sellerId}),and(sender_user_id.eq.${sellerId},receiver_user_id.eq.${user.id})`);

      const { data, error } = await query.order('created_at', { ascending: true });

      if (error) throw error;

      // For sellers, detect the other user from the most recent message
      if (isSeller && data && data.length > 0) {
        const mostRecentMsg = data[data.length - 1];
        const detectedOtherId = mostRecentMsg.sender_user_id === user.id
          ? mostRecentMsg.receiver_user_id
          : mostRecentMsg.sender_user_id;
        setOtherUserId(detectedOtherId);
      }

      if (isPolling) {
        setMessages(prev => {
          const existingIds = new Set(prev.filter(m => !m.optimistic).map(m => m.id));
          const newMessages = (data || []).filter(msg => !existingIds.has(msg.id));

          if (newMessages.length > 0) {
            const combined = [...prev.filter(m => !m.optimistic), ...newMessages];
            return combined.sort((a, b) =>
              new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            );
          }
          return prev;
        });
      } else {
        setMessages(data || []);
      }

      lastFetchTimeRef.current = new Date();
      await markMessagesAsRead();
    } catch (err) {
      console.error('Error fetching messages:', err);
    } finally {
      if (!isPolling) {
        setLoading(false);
      }
    }
  };

  const markMessagesAsRead = async () => {
    if (!user) return;

    try {
      await supabase
        .from('messages')
        .update({ read: true })
        .eq('listing_id', listingId)
        .eq('receiver_user_id', user.id)
        .eq('read', false);
    } catch (err) {
      console.error('Error marking messages as read:', err);
    }
  };

  const markMessagesDelivered = async () => {
    if (!user || receiptsMarkedRef.current) return;

    const latestReceivedMessage = messages
      .filter(m => m.receiver_user_id === user.id && !m.delivered_at && !m.optimistic)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

    if (!latestReceivedMessage) return;

    try {
      await supabase.rpc('mark_messages_delivered', {
        p_listing_id: listingId,
        p_receiver_id: user.id,
        p_up_to_message_id: latestReceivedMessage.id,
      });
    } catch (err) {
      console.error('Error marking messages as delivered:', err);
    }
  };

  const markMessagesSeen = async () => {
    if (!user) return;

    const latestReceivedMessage = messages
      .filter(m => m.receiver_user_id === user.id && !m.seen_at && !m.optimistic)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

    if (!latestReceivedMessage) return;

    try {
      await supabase.rpc('mark_messages_seen', {
        p_listing_id: listingId,
        p_receiver_id: user.id,
        p_up_to_message_id: latestReceivedMessage.id,
      });

      receiptsMarkedRef.current = true;
    } catch (err) {
      console.error('Error marking messages as seen:', err);
    }
  };

  const updateMyLastSeen = async () => {
    if (!user) return;

    const now = new Date();
    const timeSinceLastUpdate = now.getTime() - lastSeenUpdateRef.current.getTime();

    if (timeSinceLastUpdate < 60000) {
      return;
    }

    try {
      await supabase.rpc('update_my_last_seen');
      lastSeenUpdateRef.current = now;
    } catch (err) {
      console.error('Error updating last seen:', err);
    }
  };

  const fetchOtherUserLastSeen = async () => {
    if (!user || !otherUserId) return;

    try {
      const { data, error } = await supabase.rpc('get_participant_last_seen', {
        p_user_id: otherUserId,
      });

      if (error) throw error;

      setOtherUserLastSeen(data);
    } catch (err) {
      console.error('Error fetching last seen:', err);
    }
  };

  const setupRealtimeSubscription = () => {
    if (!user) return;

    const channelName = `conversation:${listingId}:${user.id}`;

    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `listing_id=eq.${listingId}`,
        },
        async (payload) => {
          const newMessageData = payload.new;

          // Check if this message involves the current user
          const isRelevant =
            newMessageData.sender_user_id === user.id ||
            newMessageData.receiver_user_id === user.id;

          if (!isRelevant) {
            return;
          }

          // Detect other user for sellers
          if (isSeller && newMessageData.sender_user_id !== user.id) {
            setOtherUserId(newMessageData.sender_user_id);
          }

          setIsOtherUserTyping(false);
          if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
          }

          const { data: senderData } = await supabase
            .from('users')
            .select('id, full_name')
            .eq('id', newMessageData.sender_user_id)
            .maybeSingle();

          const newMsg: Message = {
            ...newMessageData,
            sender: senderData || undefined,
          };

          setMessages((prev) => {
            const exists = prev.some(m => m.id === newMsg.id);
            if (exists) {
              return prev.map(m =>
                m.optimistic && m.body === newMsg.body && m.sender_user_id === newMsg.sender_user_id
                  ? newMsg
                  : m
              ).filter(m => !m.optimistic || m.id === newMsg.id);
            }

            const withoutOptimistic = prev.filter(m =>
              !m.optimistic || (m.body !== newMsg.body || m.sender_user_id !== newMsg.sender_user_id)
            );
            return [...withoutOptimistic, newMsg];
          });

          if (newMessageData.receiver_user_id === user.id) {
            await markMessagesAsRead();
          }
        }
      )
      .on('broadcast', { event: 'typing_start' }, (payload) => {
        if (otherUserId && payload.payload.sender_id === otherUserId) {
          setIsOtherUserTyping(true);

          if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
          }

          typingTimeoutRef.current = setTimeout(() => {
            setIsOtherUserTyping(false);
          }, 5000);
        }
      })
      .on('broadcast', { event: 'typing_stop' }, (payload) => {
        if (otherUserId && payload.payload.sender_id === otherUserId) {
          setIsOtherUserTyping(false);
          if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = null;
          }
        }
      })
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `listing_id=eq.${listingId}`,
        },
        (payload) => {
          const updatedMessage = payload.new;

          const isRelevant =
            updatedMessage.sender_user_id === user.id ||
            updatedMessage.receiver_user_id === user.id;

          if (!isRelevant) return;

          setMessages(prev =>
            prev.map(m =>
              m.id === updatedMessage.id
                ? { ...m, delivered_at: updatedMessage.delivered_at, seen_at: updatedMessage.seen_at }
                : m
            )
          );
        }
      )
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const presenceKeys = Object.keys(state);
        const otherUserPresent = otherUserId && presenceKeys.some(key => {
          const presences = state[key];
          return presences.some((p: any) => p.user_id === otherUserId);
        });
        setIsOtherUserOnline(!!otherUserPresent);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        if (otherUserId) {
          const joiningUser = newPresences.find((p: any) => p.user_id === otherUserId);
          if (joiningUser) {
            setIsOtherUserOnline(true);
          }
        }
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        if (otherUserId) {
          const leavingUser = leftPresences.find((p: any) => p.user_id === otherUserId);
          if (leavingUser) {
            setIsOtherUserOnline(false);
            fetchOtherUserLastSeen();
          }
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true);
          stopPolling();

          await channel.track({
            user_id: user.id,
            online_at: new Date().toISOString(),
          });
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setIsConnected(false);
          startPolling();
        } else if (status === 'CLOSED') {
          setIsConnected(false);
          startPolling();
        }
      });

    channelRef.current = channel;
  };

  const cleanupSubscription = async () => {
    if (channelRef.current) {
      emitTypingStop();
      await channelRef.current.untrack();
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    stopPolling();

    await updateMyLastSeen();

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
    if (typingDebounceRef.current) {
      clearTimeout(typingDebounceRef.current);
      typingDebounceRef.current = null;
    }
    if (typingStopTimeoutRef.current) {
      clearTimeout(typingStopTimeoutRef.current);
      typingStopTimeoutRef.current = null;
    }
  };

  const startPolling = () => {
    if (pollingIntervalRef.current) return;

    pollingIntervalRef.current = setInterval(() => {
      fetchMessages(true);
    }, 5000);
  };

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  };

  const emitTypingStart = () => {
    if (!channelRef.current || !user) return;

    const now = new Date();
    const timeSinceLastEmit = now.getTime() - lastTypingEmitRef.current.getTime();

    if (timeSinceLastEmit < 2500) {
      return;
    }

    channelRef.current.send({
      type: 'broadcast',
      event: 'typing_start',
      payload: {
        sender_id: user.id,
        conversation_id: conversationId,
      },
    });

    lastTypingEmitRef.current = now;
  };

  const emitTypingStop = () => {
    if (!channelRef.current || !user) return;

    channelRef.current.send({
      type: 'broadcast',
      event: 'typing_stop',
      payload: {
        sender_id: user.id,
        conversation_id: conversationId,
      },
    });

    lastTypingEmitRef.current = new Date(0);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewMessage(value);

    if (!value.trim() || !otherUserId) return;

    if (typingDebounceRef.current) {
      clearTimeout(typingDebounceRef.current);
    }

    typingDebounceRef.current = setTimeout(() => {
      emitTypingStart();
    }, 300);

    if (typingStopTimeoutRef.current) {
      clearTimeout(typingStopTimeoutRef.current);
    }

    typingStopTimeoutRef.current = setTimeout(() => {
      emitTypingStop();
    }, 2000);
  };

  const handleInputBlur = () => {
    emitTypingStop();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newMessage.trim() || sending || !otherUserId) return;

    emitTypingStop();

    if (typingDebounceRef.current) {
      clearTimeout(typingDebounceRef.current);
      typingDebounceRef.current = null;
    }
    if (typingStopTimeoutRef.current) {
      clearTimeout(typingStopTimeoutRef.current);
      typingStopTimeoutRef.current = null;
    }

    const messageText = newMessage.trim();
    const optimisticId = `optimistic-${Date.now()}`;

    const optimisticMessage: Message = {
      id: optimisticId,
      listing_id: listingId,
      sender_user_id: user.id,
      receiver_user_id: otherUserId,
      body: messageText,
      read: false,
      created_at: new Date().toISOString(),
      sender: {
        id: user.id,
        full_name: user.full_name || 'You',
      },
      optimistic: true,
    };

    setMessages(prev => [...prev, optimisticMessage]);
    setNewMessage('');

    try {
      setSending(true);

      const { data, error } = await supabase
        .from('messages')
        .insert([
          {
            listing_id: listingId,
            sender_user_id: user.id,
            receiver_user_id: otherUserId,
            body: messageText,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setMessages(prev =>
        prev.map(m =>
          m.id === optimisticId
            ? { ...data, sender: optimisticMessage.sender }
            : m
        )
      );
    } catch (err) {
      console.error('Error sending message:', err);

      setMessages(prev => prev.filter(m => m.id !== optimisticId));

      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  const getReceiptStatus = (message: Message) => {
    if (message.optimistic) {
      return 'Sending...';
    }
    if (message.seen_at) {
      return 'Seen';
    }
    if (message.delivered_at) {
      return 'Delivered';
    }
    return 'Sent';
  };

  const getLastSeenText = () => {
    if (isOtherUserOnline) {
      return 'Online';
    }

    if (!otherUserLastSeen) {
      return null;
    }

    const lastSeenDate = new Date(otherUserLastSeen);
    const now = new Date();
    const diffMs = now.getTime() - lastSeenDate.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 24) {
      return 'Last seen today';
    }
    if (diffDays < 3) {
      return 'Last seen recently';
    }
    return `Last seen ${diffDays} days ago`;
  };

  if (!user) {
    return (
      <div className="bg-gray-50 rounded-lg p-6 text-center">
        <p className="text-gray-600">Please log in to message the seller</p>
      </div>
    );
  }

  // For sellers viewing their own listing with no messages yet
  if (isSeller && messages.length === 0) {
    return (
      <div className="bg-blue-50 rounded-lg p-6">
        <p className="text-blue-800 text-sm">
          This is your listing. When buyers message you, the conversation will appear here and you can reply directly.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900">
                {isSeller ? 'Buyer Messages' : 'Message Seller'}
              </h3>
              {isOtherUserOnline && otherUserId && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium text-teal-700 bg-teal-50 rounded-full">
                  <span className="w-1.5 h-1.5 bg-teal-500 rounded-full"></span>
                  Online
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {isSeller ? (
                otherUserId && messages.length > 0 ? (
                  <>
                    Chat with buyer
                    {!isOtherUserOnline && getLastSeenText() && (
                      <span className="text-gray-400"> • {getLastSeenText()}</span>
                    )}
                  </>
                ) : (
                  'Waiting for buyer messages'
                )
              ) : (
                <>
                  Chat with {sellerName}
                  {!isOtherUserOnline && getLastSeenText() && (
                    <span className="text-gray-400"> • {getLastSeenText()}</span>
                  )}
                </>
              )}
            </p>
          </div>
          <div className="flex items-center gap-1" title={isConnected ? 'Connected' : 'Reconnecting...'}>
            {isConnected ? (
              <Wifi className="h-4 w-4 text-green-600" />
            ) : (
              <WifiOff className="h-4 w-4 text-gray-400" />
            )}
          </div>
        </div>
      </div>

      <div className="h-80 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400 text-sm">
              {isSeller ? 'No messages yet. Buyers can message you about this listing.' : 'No messages yet. Start the conversation!'}
            </p>
          </div>
        ) : (
          messages.map((message) => {
            const isOwnMessage = message.sender_user_id === user.id;
            return (
              <div
                key={message.id}
                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[75%] rounded-lg px-4 py-2 ${
                    isOwnMessage
                      ? 'bg-brand-gold-500 text-white'
                      : 'bg-gray-100 text-gray-900'
                  } ${message.optimistic ? 'opacity-60' : ''}`}
                >
                  <p className="text-sm break-words">{message.body}</p>
                  <p
                    className={`text-xs mt-1 flex items-center gap-1 ${
                      isOwnMessage ? 'text-brand-gold-100' : 'text-gray-500'
                    }`}
                  >
                    {message.optimistic ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>{formatMessageTime(message.created_at, now)}</span>
                        {isOwnMessage && (
                          <span className="text-xs">• {getReceiptStatus(message)}</span>
                        )}
                      </>
                    )}
                  </p>
                </div>
              </div>
            );
          })
        )}
        {isOtherUserTyping && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg px-4 py-2">
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <p className="text-xs text-gray-500">Typing...</p>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200">
        <div className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            placeholder={otherUserId ? "Type your message..." : "Waiting for first message..."}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 disabled:bg-gray-100"
            disabled={sending || !otherUserId}
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || sending || !otherUserId}
            className="px-4 py-2 bg-brand-gold-500 text-white rounded-lg hover:bg-brand-gold-600 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-2"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Send</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
