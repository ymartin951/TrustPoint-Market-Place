# TrustPoint Analytics - Quick Start

## 🚀 5-Minute Setup

### Step 1: Create GA4 Property

1. Go to https://analytics.google.com/
2. Click **Admin** → **Create Property**
3. Name: "TrustPoint Ghana"
4. Click through setup wizard
5. Select **Web** platform
6. Copy your **Measurement ID** (looks like `G-XXXXXXXXXX`)

### Step 2: Add to Environment

Open `.env` file and add:

```env
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

Replace `G-XXXXXXXXXX` with your actual ID.

### Step 3: Deploy

```bash
npm run build
# Deploy to production
```

### Step 4: Verify

1. Go to GA4 → **Reports** → **Realtime**
2. Visit your site
3. See your visit appear in real-time!

---

## 📊 What's Being Tracked

### Automatic
- ✅ **Page views** - All navigation
- ✅ **User location** - Ghana regions
- ✅ **Device type** - Mobile/Desktop
- ✅ **Traffic sources** - Where users come from

### Custom Events

| Event | What it tracks |
|-------|---------------|
| `listing_view` | Someone views a listing |
| `contact_seller_click` | Someone clicks to contact seller |
| `listing_create` | Someone posts a listing |
| `report_listing` | Someone reports a listing |
| `whatsapp_support_click` | Someone clicks WhatsApp support |
| `trustpoint_pay_notice_view` | TrustPoint Pay notice shown |

---

## 🔍 Where to Find Data

### Real-Time Activity
**Reports** → **Realtime**
- See current visitors
- Live events firing
- Pages being viewed

### Event Reports
**Reports** → **Engagement** → **Events**
- All custom events
- Click on event name for details
- See event parameters

### Page Analytics
**Reports** → **Engagement** → **Pages and screens**
- Most viewed pages
- Time on page
- Bounce rates

### User Demographics
**Reports** → **User attributes** → **Demographics**
- User locations
- Device breakdown
- Browser types

---

## 🎯 Key Metrics to Watch

### Marketplace Health
1. **Daily Active Users** - Growth indicator
2. **Listing Views** - Inventory engagement
3. **Contact Seller Clicks** - Conversion rate
4. **New Listings Created** - Seller engagement

### Trust Signals
1. **Verified vs Unverified Seller Contacts**
   - Go to **Explore** → **Free form**
   - Dimension: `seller_verified`
   - Metric: `Event count`
   - Filter: `contact_seller_click`

2. **Report Rate** - Safety metric
   - Count of `report_listing` events
   - Compare by category

### Support Performance
1. **WhatsApp Support Clicks by Source**
   - Which support buttons work best?
   - Optimize placement

---

## 🔒 Privacy Features

### What We Track
✅ Listing views (ID, category, region)
✅ Button clicks and interactions
✅ Page navigation patterns
✅ Verification status impact

### What We DON'T Track
❌ Names, emails, phone numbers
❌ Messages between users
❌ Payment info or Mobile Money details
❌ Exact GPS location
❌ Personal conversations

### Built-in Privacy
- IP addresses anonymized
- Respects "Do Not Track"
- Disabled in development
- No PII ever collected

---

## 🛠️ Development vs Production

### Development Mode
- Analytics **disabled** automatically
- Events logged to console: `[Analytics - Dev Mode]`
- No data sent to Google
- Test event names and parameters

### Production Mode
Analytics active when:
- `VITE_GA_MEASUREMENT_ID` is set
- Not in development mode
- User hasn't enabled Do Not Track

---

## 🐛 Quick Debugging

### Check if GA4 is loaded
Open browser console:
```javascript
window.gtag
// Should be a function
```

### View events in console (dev mode)
Look for:
```
[Analytics - Dev Mode] event listing_view {...}
```

### Real-time event verification
1. Install [GA Debugger Extension](https://chrome.google.com/webstore/detail/google-analytics-debugger/jnkmfdileelhofjcijamephohjechhna)
2. Go to GA4 → **Admin** → **DebugView**
3. Perform actions on site
4. See detailed event logs

---

## 📈 Popular Reports to Create

### 1. Verified Seller Advantage

**Question**: Do verified sellers get more contacts?

**How to check**:
1. **Explore** → **Free form**
2. **Dimension**: `seller_verified`
3. **Metric**: `Event count`
4. **Filter**: Event name = `contact_seller_click`
5. **Compare**: true vs false

---

### 2. Top Categories

**Question**: What categories are most popular?

**How to check**:
1. **Explore** → **Free form**
2. **Dimension**: `category`
3. **Metric**: `Event count`
4. **Filter**: Event name = `listing_view`
5. **Sort**: By count descending

---

### 3. Support Channel Performance

**Question**: Which support buttons get clicked most?

**How to check**:
1. **Explore** → **Free form**
2. **Dimension**: `source`
3. **Metric**: `Event count`
4. **Filter**: Event name = `whatsapp_support_click`
5. **Result**: help_page vs footer vs floating_button vs pay_notice

---

### 4. Conversion Funnel

**Question**: How many people view → contact?

**How to check**:
1. **Explore** → **Funnel exploration**
2. **Step 1**: `listing_view`
3. **Step 2**: `contact_seller_click`
4. **Result**: Conversion rate %

---

## 📱 Mobile Optimization

Analytics are optimized for mobile:
- Lightweight tracking code
- Async loading (no blocking)
- Batched events
- Efficient data usage

---

## 🎓 Learning Resources

### Google Documentation
- [GA4 Basics](https://support.google.com/analytics/answer/9304153)
- [Custom Events](https://support.google.com/analytics/answer/9267735)
- [DebugView](https://support.google.com/analytics/answer/7201382)

### TrustPoint Docs
- `ANALYTICS_GUIDE.md` - Full documentation
- `src/lib/analytics.ts` - Code implementation
- `src/components/Analytics.tsx` - Integration

---

## ✅ Setup Checklist

- [ ] Created GA4 property
- [ ] Copied Measurement ID
- [ ] Added to `.env` file
- [ ] Deployed to production
- [ ] Verified in Realtime reports
- [ ] Checked custom events firing
- [ ] Created first custom report
- [ ] Set up conversion tracking

---

## 🆘 Need Help?

### Common Issues

**Events not showing up**
- Check `.env` has correct `VITE_GA_MEASUREMENT_ID`
- Verify you're in production mode
- Disable browser ad blockers
- Check GA4 Realtime (can take 5-10 seconds)

**GA4 script not loading**
- Check browser console for errors
- Disable privacy extensions temporarily
- Verify Measurement ID format

**Seeing events in dev mode**
- Normal! Events logged to console
- They won't appear in GA4
- Deploy to production to see real data

### Get Support
- TrustPoint Support: support@trustpoint.gh
- WhatsApp: Via TrustPoint Help page
- Full docs: `ANALYTICS_GUIDE.md`

---

## 🎉 You're All Set!

Analytics are now tracking your marketplace performance. Monitor your key metrics weekly and optimize based on data!

**Pro Tip**: Set up a weekly email report in GA4 to stay updated automatically.

---

**Last Updated**: 2025-01-07
