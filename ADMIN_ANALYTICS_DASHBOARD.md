# TrustPoint Admin Analytics Dashboard

## Overview

Internal analytics dashboard for TrustPoint admins to monitor marketplace health, user engagement, and trust signals. This system uses **internal event logging** (not GA4 API) for fast, privacy-safe analytics.

---

## Features

### ✅ Privacy-Safe Analytics
- **No personal data stored**: No names, phone numbers, emails, messages, or payment info
- **User type only**: Events track "anon" or "authenticated" (no user IDs)
- **Admin-only access**: Dashboard protected by role-based access control
- **Server-side validation**: Edge Function validates and sanitizes all events

### ✅ Real-Time Event Tracking

The system tracks 7 key events:
1. **page_view** - Page navigation
2. **listing_view** - Listing detail page views
3. **contact_seller_click** - WhatsApp contact button clicks
4. **listing_create** - New listing submissions
5. **report_listing** - Listing reports
6. **whatsapp_support_click** - Support contact clicks
7. **trustpoint_pay_notice_view** - Payment notice views

### ✅ Comprehensive Dashboard

**KPI Cards:**
- Total Events
- Listing Views
- Contact Clicks (with conversion rate)
- New Listings
- Reports
- WhatsApp Support Clicks

**Trend Analysis:**
- Daily listing views trend
- Daily contact clicks trend

**Performance Breakdown:**
- Top Categories (views, contacts, reports)
- Top Locations (views, contacts)
- Top Listings (with titles and links)

**Support Analytics:**
- WhatsApp click source breakdown
- Identifies most effective support channels

---

## Architecture

### 1. Database: `event_analytics` Table

```sql
CREATE TABLE event_analytics (
  id uuid PRIMARY KEY,
  event_name text NOT NULL,           -- Event type
  event_time timestamptz NOT NULL,    -- Server timestamp
  user_type text NOT NULL,            -- "anon" or "authenticated"
  listing_id text,                    -- Optional listing reference
  category text,                      -- Optional category
  location text,                      -- Optional region
  source text,                        -- Optional event source
  metadata jsonb,                     -- Non-sensitive data only
  created_at timestamptz DEFAULT now()
);
```

**Indexes:**
- `(event_name, event_time)` - Fast event filtering
- `listing_id` - Listing-specific queries
- `category` - Category analysis
- `location` - Regional analysis
- `event_time` - Date range queries

**Security:**
- RLS enabled
- Admin-only read access
- Service role insert (via Edge Function)

---

### 2. Edge Function: `track-analytics-event`

**Endpoint:** `POST /functions/v1/track-analytics-event`

**Features:**
- ✅ Event name validation (allowlist)
- ✅ Sensitive data filtering (phone, email, passwords, etc.)
- ✅ Rate limiting (60 requests/minute per IP)
- ✅ Server-side timestamps (ignores client time)
- ✅ CORS enabled

**Request Body:**
```json
{
  "event_name": "listing_view",
  "listing_id": "abc123",
  "category": "Electronics",
  "location": "Greater Accra",
  "source": null,
  "user_type": "anon",
  "metadata": {}
}
```

**Security:**
- Automatically strips sensitive keys
- Rate limits prevent spam
- Service role prevents direct table access

---

### 3. Client-Side Tracking: Dual Mode

**Location:** `src/lib/analytics.ts`

All tracking functions now **dual-track**:
1. **GA4** - For marketing and SEO (if enabled)
2. **Internal DB** - For admin dashboard (always active)

**Features:**
- Deduplication (10-second window)
- Non-blocking async requests
- Automatic retry on failure
- Privacy-safe parameter mapping

**Example:**
```typescript
trackListingView({
  listingId: 'abc123',
  category: 'Electronics',
  location: 'Greater Accra'
});
```

This fires:
1. GA4 event (if GA_MEASUREMENT_ID set)
2. Internal event to Edge Function

---

### 4. Admin Dashboard: `/admin/analytics`

**Location:** `src/pages/admin/Analytics.tsx`

**Access:** Admin role only (protected by `AdminRoute`)

**Features:**

#### Date Range Selector
- Today
- Last 7 days
- Last 30 days
- Custom range (with date picker)

#### KPI Cards
- Color-coded icons
- Real-time metrics
- Conversion rate calculation

#### Trend Charts
- Daily breakdown
- Listing views over time
- Contact clicks over time

#### Performance Tables
- Top 10 categories
- Top 10 locations
- Top 10 listings (with links)

#### Support Analytics
- WhatsApp click sources
- Channel effectiveness

#### CSV Export
- One-click download
- Includes all metrics
- Date-stamped filename

---

## Usage

### For Admins

1. **Access Dashboard**
   - Navigate to `/admin/analytics`
   - Must be logged in with admin role

2. **Select Date Range**
   - Click date range buttons
   - Or use custom date picker
   - Data loads automatically

3. **View Metrics**
   - Scroll through KPIs
   - Analyze trends
   - Review top performers

4. **Export Data**
   - Click "Export CSV" button
   - File downloads automatically
   - Open in Excel or Google Sheets

---

### For Developers

#### Adding New Events

1. **Update Database Constraint**

Add event name to allowlist in migration:
```sql
CONSTRAINT valid_event_name CHECK (event_name IN (
  'page_view',
  'listing_view',
  'your_new_event',  -- Add here
  ...
))
```

2. **Update Edge Function**

Add to `ALLOWED_EVENTS` array:
```typescript
const ALLOWED_EVENTS = [
  'page_view',
  'listing_view',
  'your_new_event',  // Add here
  ...
];
```

3. **Create Tracking Function**

Add to `src/lib/analytics.ts`:
```typescript
export function trackYourNewEvent(params: {
  param1: string;
  param2: number;
}) {
  const eventParams = {
    param1: params.param1,
    metadata: { param2: params.param2 },
  };

  gtag('event', 'your_new_event', eventParams);
  trackInternalEvent('your_new_event', eventParams);
}
```

4. **Call From Component**

```typescript
import { trackYourNewEvent } from '../lib/analytics';

// After user action
trackYourNewEvent({ param1: 'value', param2: 123 });
```

---

## Data Aggregation

**Location:** `src/lib/analyticsData.ts`

### Available Functions

#### `getAnalyticsSummary(fromDate, toDate)`
Returns KPI counts for date range.

#### `getTrendData(eventName, fromDate, toDate)`
Returns daily counts for specific event.

#### `getTopCategories(fromDate, toDate)`
Returns top categories with views/contacts/reports.

#### `getTopLocations(fromDate, toDate)`
Returns top locations with views/contacts.

#### `getTopListings(fromDate, toDate)`
Returns top listings with titles and stats.

#### `getWhatsAppSourceBreakdown(fromDate, toDate)`
Returns WhatsApp click sources with counts.

---

## Performance Optimizations

### Database
- Indexed on all frequently queried columns
- Efficient date range filtering
- Batch aggregation queries

### Edge Function
- In-memory rate limiting
- Fast event validation
- Minimal processing overhead

### Client
- Deduplication prevents spam
- Non-blocking async requests
- Failed events don't block UI

### Dashboard
- Parallel data loading
- Efficient aggregation queries
- Cached results (future: add Redis)

---

## Privacy Compliance

### What We Track
✅ Event types (listing_view, contact_seller_click, etc.)
✅ Listing IDs (public identifiers)
✅ Categories (public data)
✅ Regions (not GPS, just region names)
✅ Event sources (UI element locations)
✅ User type (anon/authenticated only)

### What We DON'T Track
❌ Names
❌ Phone numbers
❌ Email addresses
❌ Messages
❌ Payment info
❌ Mobile Money details
❌ Exact user IDs
❌ GPS coordinates
❌ Personal conversations

### Security Measures
- Server-side event validation
- Sensitive key filtering
- Rate limiting
- Admin-only access
- RLS policies
- No personal data storage

---

## Monitoring & Maintenance

### Health Checks

1. **Event Logging Working?**
   - Check `/admin/analytics` for recent events
   - Look at "Total Events" KPI
   - Should increment in real-time

2. **Edge Function Healthy?**
   - Check Supabase Functions dashboard
   - Monitor error rates
   - Check rate limit hits

3. **Database Performance?**
   - Monitor query times
   - Check index usage
   - Watch table size

### Maintenance Tasks

#### Weekly
- Review event volumes
- Check for anomalies
- Monitor error rates

#### Monthly
- Analyze top categories
- Review conversion rates
- Export and archive data

#### Quarterly
- Database optimization
- Index review
- Add rollup tables if needed

---

## Troubleshooting

### Events Not Appearing

**Issue:** Dashboard shows 0 events

**Solutions:**
1. Check Edge Function is deployed:
   ```bash
   supabase functions list
   ```

2. Check browser console for errors

3. Verify RLS policies:
   ```sql
   SELECT * FROM event_analytics LIMIT 1;
   ```

4. Check rate limiting (wait 1 minute)

---

### Dashboard Shows "Access Denied"

**Issue:** Non-admin user sees error

**Solution:** This is correct behavior. Only users with `role = 'admin'` can access dashboard.

---

### Slow Dashboard Load

**Issue:** Dashboard takes >3 seconds to load

**Solutions:**
1. Check date range (narrow it down)
2. Add caching layer
3. Create daily rollup table
4. Optimize aggregation queries

---

### High Event Volume

**Issue:** Too many events stored

**Solutions:**
1. Add data retention policy
2. Archive old events monthly
3. Implement event sampling
4. Add aggregation tables

---

## Future Enhancements

### Phase 2 (Optional)
- [ ] Real-time websocket updates
- [ ] Chart visualizations (Chart.js)
- [ ] Conversion funnel analysis
- [ ] Cohort analysis
- [ ] Email reports
- [ ] Custom alerts

### Phase 3 (Optional)
- [ ] Daily rollup tables
- [ ] Redis caching layer
- [ ] Advanced filtering
- [ ] Custom report builder
- [ ] API for external tools

---

## Files Reference

### Database
- `supabase/migrations/*_create_event_analytics_table.sql`

### Edge Function
- `supabase/functions/track-analytics-event/index.ts`

### Client Utilities
- `src/lib/analytics.ts` - Event tracking
- `src/lib/analyticsData.ts` - Data aggregation

### UI Components
- `src/pages/admin/Analytics.tsx` - Dashboard page
- `src/components/AdminLayout.tsx` - Navigation (updated)
- `src/App.tsx` - Route added

---

## API Reference

### Track Event (Internal)

**Endpoint:** `POST {SUPABASE_URL}/functions/v1/track-analytics-event`

**Headers:**
```
Content-Type: application/json
```

**Body:**
```json
{
  "event_name": "listing_view",
  "listing_id": "optional-listing-id",
  "category": "optional-category",
  "location": "optional-location",
  "source": "optional-source",
  "user_type": "anon",
  "metadata": {}
}
```

**Response:**
```json
{
  "success": true
}
```

**Errors:**
- `400` - Invalid event_name
- `429` - Rate limit exceeded
- `500` - Internal server error

---

## Summary

✅ **Privacy-safe** internal analytics
✅ **Dual tracking** (GA4 + internal DB)
✅ **Real-time** event logging
✅ **Admin-only** dashboard
✅ **Mobile-first** responsive UI
✅ **Fast queries** with indexes
✅ **Rate-limited** to prevent abuse
✅ **CSV export** for offline analysis
✅ **No regressions** to main site
✅ **7 key events** tracked

The admin analytics dashboard provides actionable insights into marketplace health while maintaining strict privacy standards and excellent performance.

---

**Last Updated:** 2025-01-07
**Version:** 1.0.0
