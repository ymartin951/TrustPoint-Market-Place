# Trust Signals Quick Start Guide

## For Developers: How to Use Trust Signals

### 1. Display Verification Badge

```tsx
import { VerifiedSellerBadge } from '../components/VerifiedSellerBadge';

// In your component
<VerifiedSellerBadge
  user={seller}
  size="md"
  showLabel={true}
/>
```

### 2. Show Activity Status

```tsx
import { ActivityIndicator } from '../components/ActivityIndicator';

<ActivityIndicator
  lastActiveAt={user.last_active_at}
  size="sm"
/>
```

### 3. Add Trust Box to Listing Page

```tsx
import { ListingTrustBox } from '../components/ListingTrustBox';

<ListingTrustBox
  seller={listing.user}
  onReport={() => setShowReportModal(true)}
/>
```

### 4. Add Trust Banner to Page

```tsx
import { TrustBanner } from '../components/TrustBanner';

<TrustBanner />  // Add at top of page
```

### 5. Track User Activity

```tsx
import { trackActivity } from '../lib/trust';

// After successful action
trackActivity(user.id, 'listing').catch(err =>
  console.error('Failed to track activity:', err)
);

// Activity types: 'login' | 'listing' | 'message' | 'profile'
```

### 6. Get Verification Metrics

```tsx
import { getVerificationMetrics } from '../lib/trust';

const metrics = await getVerificationMetrics(userId);

if (metrics?.isMvpVerified) {
  console.log('User is MVP verified!');
}

// Check individual requirements
console.log('Has phone:', metrics?.hasPhone);
console.log('Account age:', metrics?.accountAgeDays);
console.log('Active listings:', metrics?.activeListingsCount);
console.log('Unresolved reports:', metrics?.unresolvedReportsCount);
```

### 7. Check if User is Verified (Simple)

```tsx
import { isVerifiedSeller } from '../lib/trust';

if (isVerifiedSeller(user)) {
  // User is verified (importer or seller)
}
```

---

## MVP Verification Requirements

A seller becomes verified when:

1. ✓ Has phone number
2. ✓ Account is 7+ days old
3. ✓ Has 1+ active approved listing
4. ✓ Has 0 unresolved reports

---

## Activity Tracking Locations

Already implemented in:
- ✅ Login (AuthContext)
- ✅ Create Listing
- ✅ Edit Listing
- ✅ Edit Profile

Add to new features:
- Messages (when sending)
- Any other user interactions

---

## Component Sizes

### VerifiedSellerBadge
- `size="sm"` - 3.5x3.5 icon, text-xs
- `size="md"` - 4x4 icon, text-sm (default)
- `size="lg"` - 5x5 icon, text-base

### ActivityIndicator
- `size="sm"` - 3x3 icon, text-xs
- `size="md"` - 4x4 icon, text-sm (default)

---

## Safety Reminders

Use the constants:

```tsx
import { SAFETY_REMINDERS } from '../lib/trust';

console.log(SAFETY_REMINDERS.mobileMoney);
// "TrustPoint will NEVER ask for your Mobile Money PIN or OTP."
```

Available reminders:
- `mobileMoney` - Mobile Money PIN warning
- `meetSafe` - Meet in safe public places
- `verifyItems` - Verify items before payment
- `reportSuspicious` - Report suspicious activity

---

## Database Queries

### Check Verification Status

```sql
SELECT * FROM seller_verification_status
WHERE user_id = 'xxx';
```

### Get All Verified Sellers

```sql
SELECT user_id, full_name, email
FROM seller_verification_status
WHERE is_verified_any = true;
```

### Get Sellers Close to Verification

```sql
SELECT user_id, full_name,
       account_age_days,
       active_listings_count,
       has_phone,
       unresolved_reports_count
FROM seller_verification_status
WHERE is_mvp_verified = false
  AND account_age_days >= 5
  AND active_listings_count >= 0;
```

---

## Common Patterns

### Display Trust Card on Profile

```tsx
import { SellerTrustCard } from '../components/SellerTrustCard';

<SellerTrustCard
  user={seller}
  activeListingsCount={listings.length}
/>
```

### Show Badge in Listing Card

```tsx
{listing.user && (
  <VerifiedSellerBadge
    user={listing.user}
    size="sm"
  />
)}
```

### Format Activity for Display

```tsx
import { getActivityStatus, getActivityColor } from '../lib/trust';

const status = getActivityStatus(user.last_active_at);
const colorClass = getActivityColor(user.last_active_at);

<span className={colorClass}>{status}</span>
```

---

## Testing Verification

### Create Test Verified User

```sql
-- 1. Create user with phone
INSERT INTO users (id, email, full_name, phone, created_at)
VALUES ('test-id', 'test@example.com', 'Test User', '0241234567', NOW() - INTERVAL '8 days');

-- 2. Create approved listing
INSERT INTO listings (user_id, title, description, price_ghs, category, status)
VALUES ('test-id', 'Test Item', 'Description', 100, 'Electronics', 'approved');

-- 3. Verify status
SELECT is_mvp_verified FROM seller_verification_status WHERE user_id = 'test-id';
-- Should return: true
```

---

## Troubleshooting

### Badge Not Showing

Check:
1. User has `is_verified_seller` or `is_verified_importer` = true
2. Component is imported correctly
3. User object passed to component

### Activity Not Updating

Check:
1. `trackActivity()` is called after action
2. User ID is correct
3. No console errors
4. Database permissions

### Verification Not Working

Check view:
```sql
SELECT * FROM seller_verification_status WHERE user_id = 'xxx';
```

Look at:
- `has_phone` - Should be true
- `account_age_days` - Should be >= 7
- `active_listings_count` - Should be >= 1
- `unresolved_reports_count` - Should be 0
- `is_mvp_verified` - Final result

---

## Best Practices

1. **Always use components** - Don't recreate badge logic
2. **Track activity consistently** - Add to all user actions
3. **Handle errors silently** - Activity tracking should never block UI
4. **Use TypeScript types** - Import from `../types`
5. **Test on mobile** - All components are mobile-first

---

## Need Help?

See full documentation:
- `MVP_TRUST_SIGNALS_GUIDE.md` - Complete system documentation
- `src/lib/trust.ts` - Utility functions with JSDoc comments
- Database comments - `COMMENT ON` statements in migration

---

## Quick Reference

| Component | Purpose | Location |
|-----------|---------|----------|
| VerifiedSellerBadge | Show verification badge | Profiles, listings |
| ActivityIndicator | Show last active | Profiles, seller cards |
| TrustBanner | Platform trust message | Home, search pages |
| SellerTrustCard | Full trust info | Seller profile sidebar |
| ListingTrustBox | Trust & safety box | Listing detail page |

| Function | Purpose | Returns |
|----------|---------|---------|
| isVerifiedSeller() | Check verification | boolean |
| getVerificationMetrics() | Get all metrics | Promise<Metrics> |
| getActivityStatus() | Get activity text | string |
| trackActivity() | Update last active | Promise<void> |
| getTrustScore() | Get trust level | TrustScore |

---

## That's It!

You now know how to use the trust signals system. Refer to the full guide for advanced usage and implementation details.
