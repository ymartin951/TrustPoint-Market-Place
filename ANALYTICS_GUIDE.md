# TrustPoint Analytics Guide - Google Analytics 4

## Overview

TrustPoint uses Google Analytics 4 (GA4) to track marketplace performance, user behavior, and trust signal effectiveness. This analytics implementation is:

- **Privacy-safe**: No personal data (names, phones, messages) is collected
- **Performance-optimized**: Async loading, non-blocking execution
- **Mobile-first**: Optimized for mobile user tracking
- **Development-friendly**: Disabled in dev mode with console logging

---

## Setup Instructions

### 1. Create a Google Analytics 4 Property

1. Go to [Google Analytics](https://analytics.google.com/)
2. Click **Admin** (bottom left gear icon)
3. Under **Property**, click **Create Property**
4. Enter property details:
   - **Property name**: TrustPoint Ghana
   - **Reporting time zone**: Ghana (GMT)
   - **Currency**: Ghanaian Cedi (GHS)
5. Click **Next** and complete setup
6. Select **Web** as the platform
7. Enter your website URL: `https://trustpoint.gh`
8. Click **Create stream**
9. Copy your **Measurement ID** (format: `G-XXXXXXXXXX`)

### 2. Add Measurement ID to Environment Variables

Open `.env` file and add your Measurement ID:

```env
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

Replace `G-XXXXXXXXXX` with your actual Measurement ID.

### 3. Deploy and Verify

After deployment, verify analytics are working:

1. Go to GA4 → **Reports** → **Realtime**
2. Visit your TrustPoint site
3. You should see your visit appear within 30 seconds

---

## Events Tracked

### Automatic Events

#### 1. Page Views
**Event**: `page_view`

**Triggered**: On every route change (SPA-compatible)

**Parameters**:
- `page_path`: Current route (e.g., `/listing/abc123`)
- `page_title`: Page title

**Pages tracked**:
- Home page
- Category/Search pages
- Listing detail pages
- Help & Support
- Privacy Policy
- Terms & Conditions
- All other routes

**Implementation**: Automatic via `Analytics` component in `App.tsx`

---

### Custom Events

#### 2. Listing View
**Event**: `listing_view`

**Triggered**: When a user views a listing detail page

**Parameters**:
- `listing_id`: Unique listing identifier
- `category`: Listing category (e.g., "Electronics")
- `location`: Region (e.g., "Greater Accra")

**Use Case**: Track which listings are most viewed, popular categories, regional interest

**Example**:
```typescript
trackListingView({
  listingId: 'abc123',
  category: 'Electronics',
  location: 'Greater Accra'
});
```

---

#### 3. Contact Seller Click
**Event**: `contact_seller_click`

**Triggered**: When user clicks "Contact Seller" or WhatsApp button on listing

**Parameters**:
- `listing_id`: Listing being inquired about
- `category`: Listing category
- `seller_verified`: Boolean - is seller verified

**Use Case**: Track conversion funnel, measure verified seller advantage

**Example**:
```typescript
trackContactSellerClick({
  listingId: 'abc123',
  category: 'Electronics',
  sellerVerified: true
});
```

---

#### 4. Listing Create
**Event**: `listing_create`

**Triggered**: When seller successfully creates a new listing

**Parameters**:
- `category`: Category of new listing

**Use Case**: Track seller engagement, popular selling categories

**Example**:
```typescript
trackListingCreate({
  category: 'Vehicles'
});
```

---

#### 5. Report Listing
**Event**: `report_listing`

**Triggered**: After successful listing report submission

**Parameters**:
- `listing_id`: Reported listing ID
- `reason`: Report reason (e.g., "SCAM_FRAUD", "PROHIBITED_ITEM")

**Use Case**: Track safety issues, identify problem listings

**Example**:
```typescript
trackReportListing({
  listingId: 'abc123',
  reason: 'SCAM_FRAUD'
});
```

**Report Reasons**:
- `SCAM_FRAUD`
- `PROHIBITED_ITEM`
- `FAKE_MISLEADING`
- `HARASSMENT_INAPPROPRIATE`
- `SPAM_DUPLICATE`
- `STOLEN_ITEM`
- `OTHER`

---

#### 6. WhatsApp Support Click
**Event**: `whatsapp_support_click`

**Triggered**: When user clicks any WhatsApp support link

**Parameters**:
- `source`: Where the click originated

**Sources**:
- `help_page` - Help & Support page
- `pay_notice` - TrustPoint Pay notice
- `footer` - Footer links
- `floating_button` - Floating WhatsApp button

**Use Case**: Track support channel usage, optimize support placement

**Example**:
```typescript
trackWhatsAppSupportClick({
  source: 'floating_button'
});
```

---

#### 7. TrustPoint Pay Notice View
**Event**: `trustpoint_pay_notice_view`

**Triggered**: When "TrustPoint Pay coming soon" notice is shown

**Parameters**:
- `timestamp`: ISO timestamp of view

**Use Case**: Track awareness of upcoming payment feature

**Example**:
```typescript
trackTrustPointPayNoticeView();
```

---

## Privacy & Data Collection

### What We DO Track
- Page views and navigation patterns
- Listing views (ID, category, location)
- User interactions (button clicks, form submissions)
- Category popularity
- Verification status impact
- Support channel usage

### What We DO NOT Track
- User names
- Phone numbers
- Email addresses
- Messages between users
- Payment information
- Mobile Money PINs/OTPs
- Personal conversations
- Exact user location (GPS)

### Privacy Features
- **IP Anonymization**: Enabled by default
- **Do Not Track**: Respects browser DNT setting
- **Development Mode**: Analytics disabled in dev environment
- **No Cookies**: GA4 uses cookieless tracking where possible

---

## Viewing Analytics in GA4

### Real-Time Reports

Monitor live activity:

1. Go to **Reports** → **Realtime**
2. See active users, current pages, events
3. Great for testing new deployments

### Standard Reports

#### Engagement Reports
**Reports** → **Engagement** → **Events**

View all custom events:
- `listing_view`
- `contact_seller_click`
- `listing_create`
- `report_listing`
- `whatsapp_support_click`
- `trustpoint_pay_notice_view`

#### Page Reports
**Reports** → **Engagement** → **Pages and screens**

See most visited pages, time on page, bounce rates.

#### User Reports
**Reports** → **User attributes** → **Demographics**

View user location, device, browser stats.

### Custom Reports

#### Track Verification Impact

Compare contact_seller_click events by `seller_verified`:

1. **Explore** → **Free form**
2. Add **Dimensions**: `seller_verified`
3. Add **Metrics**: `event_count`
4. Filter by event: `contact_seller_click`
5. Result: See if verified sellers get more contacts

#### Popular Categories

Track listing views by category:

1. **Explore** → **Free form**
2. Add **Dimensions**: `category`
3. Add **Metrics**: `event_count`
4. Filter by event: `listing_view`
5. Sort by count descending

#### Support Channel Performance

Compare WhatsApp support clicks by source:

1. **Explore** → **Free form**
2. Add **Dimensions**: `source`
3. Add **Metrics**: `event_count`
4. Filter by event: `whatsapp_support_click`
5. Result: See which support entry points work best

---

## Performance & Implementation

### Script Loading

GA4 script loads asynchronously:
- Non-blocking page render
- Loads after critical content
- Self-initializes on load
- Only loads once per session

**Implementation**: `src/components/Analytics.tsx`

### Event Firing

All events fire asynchronously:
- Non-blocking UI interactions
- Batched where possible
- Retry logic built-in
- Fails silently if GA unavailable

**Implementation**: `src/lib/analytics.ts`

### Development Mode

In development:
- Analytics disabled automatically
- Events logged to console
- No GA script loaded
- No data sent to Google

Check console for: `[Analytics - Dev Mode]` logs

### Production Mode

Analytics only active when:
- `NODE_ENV === 'production'`
- `VITE_GA_MEASUREMENT_ID` is set
- Do Not Track is not enabled

---

## Debugging

### Check if Analytics is Enabled

Open browser console:
```javascript
window.gtag
// Should be a function if GA is loaded
```

### View Real-Time Events

1. Open GA4 → **Realtime** → **Event count by Event name**
2. Perform actions on site
3. Events appear within 5-10 seconds

### Use GA4 DebugView

1. Install [Google Analytics Debugger](https://chrome.google.com/webstore/detail/google-analytics-debugger/jnkmfdileelhofjcijamephohjechhna) Chrome extension
2. Enable debugger
3. Go to GA4 → **Admin** → **DebugView**
4. Perform actions on site
5. See events in real-time with full details

### Common Issues

#### Events not firing

Check:
1. Is `VITE_GA_MEASUREMENT_ID` set?
2. Are you in production mode?
3. Is Do Not Track enabled?
4. Check browser console for errors

#### Script not loading

Check:
1. Browser ad blockers disabled?
2. Privacy extensions (Privacy Badger, etc.) disabled?
3. Network tab shows gtag/js request?

#### Duplicate events

Possible causes:
- Multiple `<Analytics />` components
- Component remounting unnecessarily
- Event tracking called multiple times

---

## Best Practices

### 1. Event Naming

- Use lowercase with underscores: `listing_view`
- Be descriptive but concise
- Group related events: `contact_seller_click`, `contact_support_click`

### 2. Parameter Consistency

- Always include relevant context
- Use consistent parameter names
- Keep values short and clean

### 3. Privacy

- Never track PII (personally identifiable information)
- Always anonymize IP addresses
- Respect user privacy preferences

### 4. Performance

- Fire events AFTER user actions complete
- Don't block UI with analytics
- Use timeouts for delayed events

### 5. Testing

- Test all events in staging first
- Use DebugView for verification
- Monitor error rates in production

---

## Adding New Events

To add a new custom event:

### 1. Define Event Function

Add to `src/lib/analytics.ts`:

```typescript
export function trackNewEvent(params: {
  param1: string;
  param2: number;
}) {
  if (!isAnalyticsEnabled()) return;

  gtag('event', 'new_event_name', {
    param1: params.param1,
    param2: params.param2,
  });
}
```

### 2. Call Event

In component:

```typescript
import { trackNewEvent } from '../lib/analytics';

// After user action
trackNewEvent({
  param1: 'value',
  param2: 123
});
```

### 3. Test in DebugView

1. Enable GA4 DebugView
2. Trigger event
3. Verify parameters appear correctly

### 4. Document Event

Add documentation to this guide.

---

## Key Metrics to Monitor

### Marketplace Health
- **Daily Active Users**: Track growth
- **Listing Views**: Measure inventory interest
- **Contact Clicks**: Conversion indicator
- **New Listings**: Seller engagement

### Trust Signals Impact
- **Contact Rate by Verification Status**: Do verified sellers get more contacts?
- **Report Rate**: Safety metric
- **TrustPoint Pay Interest**: Feature demand

### Support Effectiveness
- **WhatsApp Support Clicks by Source**: Optimize placement
- **Help Page Views**: Content effectiveness

### Category Performance
- **Views by Category**: Popular items
- **Listings by Category**: Supply distribution
- **Contact Rate by Category**: Conversion by type

---

## GA4 Configuration Recommendations

### Custom Definitions

Create custom dimensions in GA4:

1. **Admin** → **Custom definitions**
2. Add dimensions:
   - `seller_verified` (Event-scoped)
   - `category` (Event-scoped)
   - `location` (Event-scoped)
   - `source` (Event-scoped)

### Conversions

Mark important events as conversions:

1. **Admin** → **Events**
2. Toggle conversion for:
   - `contact_seller_click`
   - `listing_create`

### Audiences

Create useful audiences:

1. **Admin** → **Audiences** → **New audience**
2. Examples:
   - Users who viewed 3+ listings
   - Users who clicked contact on verified sellers
   - Users who reported listings
   - Frequent WhatsApp support users

---

## Compliance & GDPR

### GDPR Considerations

TrustPoint analytics are privacy-friendly:
- No PII collected
- IP anonymization enabled
- Cookieless where possible
- User can opt-out via Do Not Track

### Cookie Banner

If required, add a cookie consent banner that:
- Appears on first visit
- Allows analytics opt-out
- Stores preference in localStorage

**Implementation** (if needed):
```typescript
// Check consent before enabling analytics
const hasConsent = localStorage.getItem('analytics_consent');
if (hasConsent === 'true') {
  // Initialize GA4
}
```

---

## Support

For analytics support:
- GA4 Documentation: https://support.google.com/analytics/answer/9304153
- TrustPoint Support: support@trustpoint.gh
- WhatsApp: Contact via TrustPoint Help page

---

## Summary

### Quick Start Checklist

- [ ] Create GA4 property
- [ ] Get Measurement ID
- [ ] Add to `.env` file
- [ ] Deploy to production
- [ ] Verify in Realtime reports
- [ ] Check custom events in DebugView
- [ ] Create custom reports
- [ ] Monitor key metrics

### Events Summary

| Event | Purpose | Key Parameters |
|-------|---------|---------------|
| `page_view` | Track navigation | page_path |
| `listing_view` | Measure listing interest | listing_id, category, location |
| `contact_seller_click` | Track conversion | seller_verified |
| `listing_create` | Seller engagement | category |
| `report_listing` | Safety monitoring | reason |
| `whatsapp_support_click` | Support usage | source |
| `trustpoint_pay_notice_view` | Feature awareness | timestamp |

### Privacy Guarantee

✅ No personal data tracked
✅ IP addresses anonymized
✅ Respects Do Not Track
✅ No message content collected
✅ GDPR-friendly implementation

---

**Last Updated**: 2025-01-07
**TrustPoint Version**: 1.0.0
