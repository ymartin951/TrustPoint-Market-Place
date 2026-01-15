# TrustPoint Two-Way Messaging System

## Overview
This document describes the complete two-way messaging implementation for TrustPoint. Both buyers and sellers can now send and receive messages in real-time, with full support for read receipts, typing indicators, and online presence.

## System Architecture

### Data Model
The messaging system uses a simple, flat structure without a dedicated conversations table:

**Messages Table:**
- `id` (uuid, primary key)
- `listing_id` (uuid, foreign key to listings)
- `sender_user_id` (uuid, foreign key to users)
- `receiver_user_id` (uuid, foreign key to users)
- `body` (text)
- `read` (boolean)
- `delivered_at` (timestamptz, nullable)
- `seen_at` (timestamptz, nullable)
- `created_at` (timestamptz)

**Key Features:**
- No conversations table needed - conversation threads are derived from listing_id + participant pairs
- Messages are scoped per listing (buyer-seller conversations are per listing)
- RLS policies ensure only participants can read/write messages

### Security (RLS Policies)

**Messages Table Policies:**

1. **SELECT Policy**: "Users can view messages where they are sender or receiver"
   - Users can only see messages where `auth.uid() = sender_user_id OR auth.uid() = receiver_user_id`

2. **INSERT Policy**: "Users can create messages"
   - Users can only insert messages where `auth.uid() = sender_user_id`

3. **UPDATE Policy**: "Users can update messages they received"
   - Only receivers can mark messages as read/delivered/seen

**Security Guarantees:**
- Only conversation participants can read messages
- Users cannot send messages as someone else
- Users cannot modify messages they didn't receive
- All operations are authenticated

## Two-Way Communication Flow

### For Buyers (Non-Sellers)

1. **Initiating Conversation:**
   - Buyer opens listing detail page
   - MessageBox displays with "Message Seller" header
   - Buyer can immediately type and send messages
   - `otherUserId` is set to `sellerId` from props

2. **Receiving Replies:**
   - Seller's replies appear in real-time via Supabase realtime subscription
   - Messages are displayed in chat bubble format (left = seller, right = buyer)
   - Read receipts automatically update
   - Typing indicators show when seller is typing

### For Sellers (Listing Owners)

1. **Before First Message:**
   - Seller opens their own listing
   - MessageBox displays: "This is your listing. When buyers message you, the conversation will appear here and you can reply directly."
   - Input is disabled with placeholder: "Waiting for first message..."
   - No messages visible yet

2. **After Buyer Messages:**
   - When buyer sends first message, it appears in real-time
   - `otherUserId` is automatically detected from the incoming message
   - Input becomes enabled
   - Seller can now type and reply
   - Header updates to show "Buyer Messages" and "Chat with buyer"

3. **Ongoing Conversation:**
   - Seller sees all messages in the thread
   - Seller can send replies which buyer receives in real-time
   - Full support for typing indicators, online status, and read receipts
   - Same UX as buyer side (just different labels)

### Real-Time Features

**Both Buyers and Sellers Get:**

1. **Message Delivery:**
   - Instant message delivery via Supabase postgres_changes subscription
   - Optimistic UI updates (messages appear immediately before DB confirmation)
   - Automatic fallback to polling if realtime connection fails

2. **Read Receipts:**
   - Sent → Delivered → Seen status
   - Batch updates for efficiency
   - Real-time receipt updates for both participants

3. **Typing Indicators:**
   - Shows when other user is typing
   - Debounced to reduce network traffic (max 1 event per 2.5 seconds)
   - Auto-clears after 5 seconds of inactivity

4. **Online Presence:**
   - Green "Online" badge when other user is active
   - "Last seen today / recently / X days ago" when offline
   - Uses Supabase Presence API (no DB writes for online status)

5. **Connection Status:**
   - WiFi icon shows connection status
   - Automatic reconnection on network issues
   - Seamless fallback to polling

## Technical Implementation Details

### Dynamic Other User Detection

```typescript
// For buyers: otherUserId is the seller
const [otherUserId, setOtherUserId] = useState<string | null>(isSeller ? null : sellerId);

// For sellers: detect from first message
if (isSeller && data && data.length > 0) {
  const mostRecentMsg = data[data.length - 1];
  const detectedOtherId = mostRecentMsg.sender_user_id === user.id
    ? mostRecentMsg.receiver_user_id
    : mostRecentMsg.sender_user_id;
  setOtherUserId(detectedOtherId);
}
```

### Message Fetching

**Buyers:**
```typescript
// Fetch messages between buyer and seller for this listing
.eq('listing_id', listingId)
.or(`and(sender_user_id.eq.${user.id},receiver_user_id.eq.${sellerId}),and(sender_user_id.eq.${sellerId},receiver_user_id.eq.${user.id})`)
```

**Sellers:**
```typescript
// Fetch all messages for this listing involving the seller
.eq('listing_id', listingId)
.or(`sender_user_id.eq.${user.id},receiver_user_id.eq.${user.id}`)
```

### Real-Time Subscription

Both buyers and sellers subscribe to the same events:

```typescript
const channelName = `conversation:${listingId}:${user.id}`;

// Listen for new messages
.on('postgres_changes', { event: 'INSERT', table: 'messages', filter: `listing_id=eq.${listingId}` })

// Listen for receipt updates
.on('postgres_changes', { event: 'UPDATE', table: 'messages', filter: `listing_id=eq.${listingId}` })

// Listen for typing indicators
.on('broadcast', { event: 'typing_start' })
.on('broadcast', { event: 'typing_stop' })

// Track presence
.on('presence', { event: 'sync' })
.on('presence', { event: 'join' })
.on('presence', { event: 'leave' })
```

### Message Relevance Filtering

Messages are filtered to ensure users only see relevant messages:

```typescript
const isRelevant =
  newMessageData.sender_user_id === user.id ||
  newMessageData.receiver_user_id === user.id;
```

## User Experience

### Mobile-First Design

- Fixed height message area (320px) with scroll
- Input field always visible at bottom
- Optimized for small screens
- Touch-friendly buttons and interactions

### Visual Feedback

- **Sent Messages (right-aligned):**
  - Gold background
  - White text
  - Receipt status: Sent → Delivered → Seen
  - Timestamp

- **Received Messages (left-aligned):**
  - Gray background
  - Dark text
  - Timestamp

- **Optimistic Updates:**
  - Messages appear immediately with loading spinner
  - Lower opacity until confirmed from DB
  - Auto-replaced with real message when saved

### Empty States

**Buyer (No Messages):**
"No messages yet. Start the conversation!"

**Seller (No Messages):**
"No messages yet. Buyers can message you about this listing."

**Seller (No Conversation Yet):**
"This is your listing. When buyers message you, the conversation will appear here and you can reply directly."

## Performance Optimizations

1. **Batch Receipt Updates:**
   - Mark multiple messages as delivered/seen in single query
   - Uses `mark_messages_delivered()` and `mark_messages_seen()` functions

2. **Throttled Updates:**
   - Typing indicators: max 1 per 2.5 seconds
   - Last seen updates: max 1 per 60 seconds
   - Receipt updates: only when needed

3. **Efficient Queries:**
   - Indexed on listing_id, sender_user_id, receiver_user_id
   - Conversation-scoped queries (no full table scans)

4. **Fallback Polling:**
   - Only activates if realtime fails
   - 5 second interval (reasonable for backup)
   - Smart deduplication prevents duplicate messages

## Testing Checklist

### Basic Two-Way Messaging
- [ ] Buyer can send message to seller
- [ ] Seller receives message in real-time (no refresh needed)
- [ ] Seller can reply to buyer
- [ ] Buyer receives reply in real-time
- [ ] Both can continue conversation back and forth

### UI States
- [ ] Buyer sees "Message Seller" header
- [ ] Seller sees "Buyer Messages" header after first message
- [ ] Seller sees disabled input before first message
- [ ] Input enables automatically when buyer messages
- [ ] Empty states show correct messages

### Real-Time Features
- [ ] Messages appear instantly for both users
- [ ] Read receipts update: Sent → Delivered → Seen
- [ ] Typing indicators work both directions
- [ ] Online status shows correctly
- [ ] Last seen updates when user goes offline

### Security
- [ ] User C cannot see messages between User A and User B
- [ ] Users cannot send messages as someone else
- [ ] Users cannot access messages from conversations they're not in
- [ ] RLS policies block unauthorized access

### Edge Cases
- [ ] Multiple messages sent rapidly don't duplicate
- [ ] Network disconnect/reconnect works smoothly
- [ ] Page refresh preserves conversation
- [ ] Optimistic updates recover from failures
- [ ] No race conditions in receipt updates

## Migration Path

**No Database Changes Required!** The existing schema already supports two-way messaging. Changes were UI/logic only:

1. Removed seller restriction in MessageBox component
2. Added dynamic `otherUserId` detection for sellers
3. Enabled realtime subscription for both buyers and sellers
4. Updated UI to support both roles
5. Fixed typing indicators and presence to work bidirectionally

## Known Limitations

1. **Per-Listing Conversations:**
   - Each listing has separate conversations
   - Same buyer-seller pair will have different threads per listing
   - This is intentional for marketplace context

2. **Single Active Conversation (Seller Side):**
   - Sellers can only view one buyer conversation at a time per listing
   - If multiple buyers message about same listing, seller sees most recent
   - Full conversation list available in Messages page

3. **No Conversation Creation API:**
   - Conversations are implicit (derived from message pairs)
   - First message creates the "conversation"
   - No separate conversation entity to manage

## Future Enhancements (Optional)

1. **Conversation List in MessageBox:**
   - For sellers with multiple buyers, show list of buyer threads
   - Allow switching between conversations
   - Would require additional UI component

2. **Dedicated Conversations Table:**
   - Store conversation metadata
   - Track participants explicitly
   - Enable group messaging (future feature)

3. **Message Attachments:**
   - Support image/file uploads
   - Store in Supabase Storage
   - Display inline in chat

4. **Push Notifications:**
   - Browser push when new message arrives
   - Email notifications for offline users
   - Mobile app push (if native apps added)

## Conclusion

TrustPoint now has a fully functional two-way messaging system that works seamlessly for both buyers and sellers. The implementation is secure, performant, and provides a modern chat experience with real-time updates, read receipts, and presence indicators.

No database migrations were required - the fix was entirely in the application logic, removing artificial restrictions that prevented sellers from replying to messages.
