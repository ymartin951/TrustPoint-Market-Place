# TrustPoint Timestamp System Fix

## Problem Diagnosis

**ROOT CAUSES IDENTIFIED:**

1. **Issue C**: Relative time function runs only once at render and never updates
2. **Issue E**: UI uses a constant "now" captured at call time

### What Was Happening

Both `MessageBox.tsx` and `Messages.tsx` had `formatTime()` functions that:
- Created a `new Date()` for "now" each time they were called
- Were only called once during component render
- Never updated as time passed, causing timestamps to remain stuck

**Example:**
- Message sent at 3:45 PM would show "just now" indefinitely
- After 5 minutes, it still showed "just now" instead of "5m ago"
- Page refresh was required to see updated timestamps

## Solution Implemented

### 1. Shared Timestamp Utility (`src/lib/timeUtils.ts`)

Created three specialized timestamp formatters:

#### `formatRelativeTime(dateString, now)`
Compact format for short time references:
- `< 45 seconds`: "just now"
- `< 60 minutes`: "5m"
- `< 24 hours`: "3h"
- `< 7 days`: "2d"
- `≥ 7 days`: "Jan 7" or "Jan 7, 2025" (if older than 1 year)

#### `formatMessageTime(dateString, now)`
Detailed format for message bubbles in chat threads:
- `< 45 seconds`: "just now"
- `< 60 minutes`: "5m ago"
- `< 24 hours`: "3:45 PM"
- `Today`: "Today 3:45 PM"
- `Yesterday`: "Yesterday 3:45 PM"
- `Older`: "Jan 7, 3:45 PM"

#### `formatConversationTime(dateString, now)`
User-friendly format for conversation lists:
- `< 1 minute`: "Just now"
- `< 60 minutes`: "5m ago"
- `< 24 hours`: "3h ago"
- `Yesterday`: "Yesterday"
- `< 7 days`: "2d ago"
- `Older`: "Jan 7"

**Key Features:**
- All functions accept a `now: Date` parameter for consistent time reference
- Future timestamp protection (if timestamp > now + 2 minutes, treat as "just now" and log warning)
- Timezone-aware (uses browser's local timezone)
- Validation for invalid dates

### 2. Auto-Updating Time Hook (`src/hooks/useRelativeTime.ts`)

```typescript
export function useRelativeTime(intervalMs: number = 60000): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
    }, intervalMs);

    return () => clearInterval(interval);
  }, [intervalMs]);

  return now;
}
```

**How It Works:**
- Returns a `Date` object representing "now"
- Automatically updates every 60 seconds (configurable)
- Uses React state to trigger re-renders
- Properly cleans up interval on unmount

**Performance Optimization:**
- Only updates once per minute (not every second)
- Single state update triggers efficient React re-render
- Minimal CPU usage on mobile devices
- No message refetching required

### 3. Component Updates

#### MessageBox Component
**Changes:**
```typescript
// Added imports
import { useRelativeTime } from '../hooks/useRelativeTime';
import { formatMessageTime } from '../lib/timeUtils';

// Added hook
const now = useRelativeTime(60000); // Update every 60 seconds

// Removed old formatTime function (was 18 lines)

// Updated timestamp rendering
<span>{formatMessageTime(message.created_at, now)}</span>
```

**Result:**
- Message timestamps auto-update every 60 seconds
- Shows "just now" → "1m ago" → "5m ago" → "3:45 PM" progression
- No page refresh needed

#### Messages Component (Conversation List)
**Changes:**
```typescript
// Added imports
import { useRelativeTime } from '../hooks/useRelativeTime';
import { formatConversationTime } from '../lib/timeUtils';

// Added hook
const now = useRelativeTime(60000);

// Removed old formatTime function (was 13 lines)

// Updated timestamp rendering
{formatConversationTime(thread.last_message_time, now)}
```

**Result:**
- Conversation list timestamps auto-update every 60 seconds
- Shows "Just now" → "5m ago" → "3h ago" → "Yesterday" progression
- Consistent with message thread timestamps

## Technical Details

### Timezone Handling
- All timestamps stored in database as UTC with timezone (PostgreSQL `timestamptz`)
- JavaScript `Date` objects automatically convert to browser's local timezone
- `toLocaleTimeString()` and `toLocaleDateString()` respect user's locale
- No manual timezone conversion needed

### Server Timestamp Source
- Database uses `DEFAULT now()` for `created_at` column
- Optimistic UI messages show "Sending..." until server responds
- Real `created_at` from server replaces optimistic timestamp
- Prevents "future timestamp" issues from client clock skew

### Performance Characteristics

**Memory:**
- Single interval per component
- Single state variable (`now`)
- No message duplication

**CPU:**
- Updates once per 60 seconds
- React efficiently re-renders only affected DOM nodes
- No expensive calculations in render path

**Network:**
- Zero additional API calls
- No message refetching for timestamp updates
- Timestamp formatting is client-side only

### Edge Cases Handled

1. **Invalid Dates:**
   - Returns "Invalid date" instead of crashing
   - Logs warning to console for debugging

2. **Future Timestamps:**
   - If `created_at > now + 2 minutes`, shows "just now"
   - Logs warning to console (indicates clock skew)
   - Prevents negative time displays

3. **Optimistic Messages:**
   - Show "Sending..." status
   - Replaced with real timestamp after server confirms
   - No timestamp shown until server responds

4. **Component Unmount:**
   - `useRelativeTime` properly cleans up interval
   - No memory leaks

## Testing Scenarios

### Manual Test Plan

1. **Initial Display:**
   - [ ] New message shows "just now"
   - [ ] Message from 5 minutes ago shows "5m ago"
   - [ ] Message from 2 hours ago shows "2:45 PM" (or time)
   - [ ] Message from yesterday shows "Yesterday 2:45 PM"
   - [ ] Old message shows "Jan 7, 2:45 PM"

2. **Auto-Update (wait 60 seconds):**
   - [ ] "just now" → "1m ago"
   - [ ] "5m ago" → "6m ago"
   - [ ] "59m ago" → "3:45 PM" (absolute time after 1 hour)
   - [ ] No page refresh required

3. **Conversation List:**
   - [ ] Matches message thread timestamps
   - [ ] Updates automatically
   - [ ] Shows "Just now", "5m ago", "3h ago", "Yesterday", "2d ago", "Jan 7"

4. **Performance:**
   - [ ] No lag on mobile devices
   - [ ] Smooth scrolling in message list
   - [ ] No excessive re-renders (check with React DevTools)

5. **Edge Cases:**
   - [ ] Optimistic message shows "Sending..." (no timestamp)
   - [ ] After send succeeds, shows real timestamp
   - [ ] No errors in console for normal messages

### Automated Test Plan (Future)

```typescript
describe('Timestamp Formatting', () => {
  it('shows "just now" for messages < 45 seconds old', () => {
    const now = new Date('2026-01-07T12:00:00Z');
    const timestamp = '2026-01-07T11:59:30Z';
    expect(formatMessageTime(timestamp, now)).toBe('just now');
  });

  it('shows "Xm ago" for messages < 60 minutes old', () => {
    const now = new Date('2026-01-07T12:00:00Z');
    const timestamp = '2026-01-07T11:55:00Z';
    expect(formatMessageTime(timestamp, now)).toBe('5m ago');
  });

  it('shows time for messages < 24 hours old', () => {
    const now = new Date('2026-01-07T15:00:00Z');
    const timestamp = '2026-01-07T12:00:00Z';
    const result = formatMessageTime(timestamp, now);
    expect(result).toMatch(/\d{1,2}:\d{2}\s[AP]M/);
  });

  it('handles future timestamps gracefully', () => {
    const now = new Date('2026-01-07T12:00:00Z');
    const timestamp = '2026-01-07T12:05:00Z';
    expect(formatMessageTime(timestamp, now)).toBe('just now');
  });

  it('handles invalid dates', () => {
    const now = new Date();
    expect(formatMessageTime('invalid', now)).toBe('Invalid date');
  });
});

describe('useRelativeTime Hook', () => {
  it('updates timestamp every 60 seconds', async () => {
    jest.useFakeTimers();
    const { result } = renderHook(() => useRelativeTime(60000));

    const firstTime = result.current;

    act(() => {
      jest.advanceTimersByTime(60000);
    });

    const secondTime = result.current;
    expect(secondTime.getTime()).toBeGreaterThan(firstTime.getTime());

    jest.useRealTimers();
  });
});
```

## Migration Notes

### No Database Changes Required
- Existing `created_at` columns already use `timestamptz DEFAULT now()`
- Server-generated timestamps are correct
- No migration needed

### Breaking Changes
- None. This is a pure UI enhancement

### Backward Compatibility
- All existing messages display correctly
- No API changes
- No data format changes

## Future Enhancements (Optional)

### 1. More Frequent Updates for Recent Messages
```typescript
// Update every 10 seconds for recent messages, every 60 for old
const interval = messages.some(m => isLessThan5MinutesOld(m)) ? 10000 : 60000;
const now = useRelativeTime(interval);
```

### 2. Exact Timestamp on Hover
```typescript
<span title={new Date(message.created_at).toLocaleString()}>
  {formatMessageTime(message.created_at, now)}
</span>
```

### 3. Internationalization (i18n)
```typescript
// Use date-fns or dayjs with locale support
import { formatDistanceToNow } from 'date-fns';
import { enUS, es, fr } from 'date-fns/locale';

formatDistanceToNow(date, { locale: currentLocale, addSuffix: true });
```

### 4. Virtualized Message List
- For very long conversations (>1000 messages)
- Only render visible messages
- Would reduce re-render cost even further

## Conclusion

The timestamp system now provides:
- ✅ Accurate relative times that update automatically
- ✅ Consistent formatting across the app
- ✅ Mobile-friendly performance (60-second updates)
- ✅ No additional API calls or refetching
- ✅ Proper timezone handling
- ✅ Edge case protection
- ✅ Clean, maintainable code

**Impact:**
- Better UX: Users see accurate "5m ago" instead of stale "just now"
- Consistency: Same timestamp format everywhere
- Performance: Minimal CPU/memory overhead
- Maintainability: Single source of truth for time formatting

**Files Changed:**
- `src/lib/timeUtils.ts` (new)
- `src/hooks/useRelativeTime.ts` (new)
- `src/components/MessageBox.tsx` (modified)
- `src/pages/Messages.tsx` (modified)

**LOC Impact:**
- Added: ~160 lines (utilities)
- Removed: ~31 lines (duplicate formatTime functions)
- Modified: ~8 lines (import + usage)
- **Net: +129 lines** (mostly shared utilities with comprehensive formatting logic)
