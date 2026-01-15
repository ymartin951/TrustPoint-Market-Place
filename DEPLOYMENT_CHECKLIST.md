# TrustPoint Production Deployment Checklist

## Pre-Deployment Requirements

### 1. Environment Variables

**Required Variables (Must be set before deployment):**

```bash
# Site Configuration
VITE_SITE_URL=https://trustpoint.gh

# Supabase Configuration (Already configured)
VITE_SUPABASE_URL=https://lxwmqlmwltghtrbledia.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Optional: Google Analytics 4 (Leave empty to disable)
VITE_GA_MEASUREMENT_ID=

# Optional: TrustPoint Pay (Set to 'true' when ready to enable payments)
VITE_TRUSTPOINT_PAY_ENABLED=false
```

**Environment Variable Notes:**
- All `VITE_*` variables are exposed to the client bundle
- NEVER put sensitive keys in `VITE_*` variables
- Supabase keys are public-safe (protected by RLS policies)
- Analytics ID is optional; analytics will be disabled if not set

### 2. Build Verification

**Run these commands locally before deploying:**

```bash
# Install dependencies
npm install

# Run production build
npm run build

# Verify build output
# Expected: dist/index.html, dist/assets/*.css, dist/assets/*.js
ls -la dist/

# Optional: Run type checking (may have warnings, but should not fail build)
npm run typecheck
```

**Expected Build Output:**
- `dist/index.html` (~1KB)
- `dist/assets/index-*.css` (~50KB)
- `dist/assets/index-*.js` (~850KB)
- Build warnings about chunk size are normal

### 3. Database & Supabase Configuration

**Verify these are deployed:**
- All migrations in `supabase/migrations/` have been applied
- **Latest Security Migration:** `fix_security_and_performance_issues_v2.sql` ✅
  - Optimized 40+ RLS policies for performance
  - Added missing foreign key indexes
  - Fixed critical security issues
  - See `SECURITY_PERFORMANCE_FIXES.md` for details
- Edge Functions deployed:
  - `sitemap` - Generates dynamic XML sitemap
  - `track-analytics-event` - Tracks user analytics events

**Check RLS Policies:**
```bash
# Connect to Supabase dashboard and verify:
# 1. All tables have RLS enabled
# 2. Public users can view approved listings only
# 3. Authenticated users can access their own data
# 4. Admin users have elevated permissions
# 5. Security fixes applied (no "always true" policies)
```

**Optional Security Enhancements (Supabase Dashboard):**
1. Enable Password Breach Check:
   - Go to Project Settings → Auth → Security
   - Enable "Password breach check (HaveIBeenPwned)"
2. Adjust Auth Connection Strategy:
   - Go to Project Settings → Auth → Database
   - Change from fixed to percentage-based (10-15%)

## Deployment Steps

### Option A: Deploy to Static Hosting (Netlify, Vercel, Cloudflare Pages)

1. **Connect Repository:**
   - Link your Git repository to the platform
   - Set branch: `main` or `production`

2. **Configure Build Settings:**
   ```
   Build Command: npm run build
   Publish Directory: dist
   Node Version: 18.x or higher
   ```

3. **Set Environment Variables:**
   - Copy all variables from `.env` to platform environment settings
   - Ensure `VITE_SITE_URL` matches your production domain

4. **Configure Redirects/Rewrites (For SPA Routing):**

   **Netlify** - Create `netlify.toml`:
   ```toml
   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

   **Vercel** - Create `vercel.json`:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

   **Cloudflare Pages** - Automatic SPA handling enabled

5. **Deploy:**
   ```bash
   # Push to main branch or trigger manual deploy
   git push origin main
   ```

### Option B: Deploy to Custom Server (VPS, DigitalOcean, AWS)

1. **Install Node.js 18+ and nginx:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs nginx
   ```

2. **Clone Repository & Build:**
   ```bash
   cd /var/www
   git clone <your-repo-url> trustpoint
   cd trustpoint
   npm install
   npm run build
   ```

3. **Configure nginx:**
   ```nginx
   server {
       listen 80;
       server_name trustpoint.gh www.trustpoint.gh;
       root /var/www/trustpoint/dist;
       index index.html;

       # Enable gzip compression
       gzip on;
       gzip_types text/css application/javascript application/json image/svg+xml;
       gzip_min_length 1000;

       # Cache static assets
       location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$ {
           expires 1y;
           add_header Cache-Control "public, immutable";
       }

       # SPA routing - serve index.html for all routes
       location / {
           try_files $uri $uri/ /index.html;
       }

       # Security headers
       add_header X-Frame-Options "SAMEORIGIN";
       add_header X-Content-Type-Options "nosniff";
       add_header X-XSS-Protection "1; mode=block";
   }
   ```

4. **Enable HTTPS with Certbot:**
   ```bash
   sudo apt-get install certbot python3-certbot-nginx
   sudo certbot --nginx -d trustpoint.gh -d www.trustpoint.gh
   ```

5. **Start nginx:**
   ```bash
   sudo nginx -t
   sudo systemctl restart nginx
   ```

## Post-Deployment Verification

### 1. Functional Testing

**Public Website (✓ Must Pass):**
- [ ] Home page loads at `https://trustpoint.gh`
- [ ] Browse listings: `/search` shows active listings
- [ ] View listing detail: Click any listing
- [ ] Category filter: Select category from home
- [ ] Region filter: Filter by region
- [ ] Search: Enter keyword and search
- [ ] View seller profile: Click seller name
- [ ] About page: `/about` loads
- [ ] Trust page: `/trust` loads
- [ ] Help page: `/help` loads
- [ ] Privacy policy: `/privacy` loads
- [ ] Terms: `/terms` loads

**Authentication (✓ Must Pass):**
- [ ] Register new account: `/register`
- [ ] Verify email sent (check Supabase auth logs)
- [ ] Login: `/login`
- [ ] Logout works
- [ ] Password reset flow

**Authenticated User Features (✓ Must Pass):**
- [ ] Create listing: `/create-listing`
- [ ] Upload images (max 5)
- [ ] View own listings: `/my-listings`
- [ ] Edit listing
- [ ] Pause/Resume listing
- [ ] Delete listing
- [ ] View messages: `/messages`
- [ ] Send message to seller
- [ ] Receive messages (check realtime)
- [ ] Edit profile: `/edit-profile`
- [ ] Change password: `/change-password`
- [ ] Apply for importer verification: `/apply-importer`
- [ ] Apply for seller verification: `/apply-seller-verification`

**Admin Features (✓ Must Pass):**
- [ ] Login as admin (email: admin@trustpoint.gh)
- [ ] Dashboard: `/admin/dashboard`
- [ ] Analytics: `/admin/analytics`
- [ ] View all listings: `/admin/listings`
- [ ] Approve/reject listing
- [ ] Suspend listing
- [ ] Hide/Remove listing
- [ ] View users: `/admin/users`
- [ ] Disable user
- [ ] View importer applications: `/admin/importers`
- [ ] Approve/reject importer
- [ ] View seller verifications: `/admin/seller-verifications`
- [ ] Approve/reject seller
- [ ] View reports: `/admin/reports`
- [ ] Close report
- [ ] View listing reports: `/admin/listing-reports`
- [ ] View support tickets: `/admin/support`
- [ ] Resolve ticket

### 2. Mobile Responsiveness Testing

**Test on these viewport sizes:**
- [ ] 320px (iPhone SE)
- [ ] 375px (iPhone X)
- [ ] 414px (iPhone Plus)
- [ ] 768px (iPad)
- [ ] 1024px (iPad Pro)

**Key Mobile Checks:**
- [ ] No horizontal scrolling
- [ ] Buttons are tap-friendly (44px min)
- [ ] Text is readable (14px+ font size)
- [ ] Header menu collapses to hamburger
- [ ] Admin menu collapses on mobile
- [ ] Tables scroll horizontally or convert to cards
- [ ] Modals fit on screen
- [ ] Forms are usable
- [ ] Images load and display correctly

### 3. SEO & Discovery

**Verify these URLs work:**
- [ ] Sitemap: `https://trustpoint.gh/sitemap.xml`
- [ ] Robots: `https://trustpoint.gh/robots.txt`

**Check Meta Tags (View source on home page):**
- [ ] `<meta name="viewport">` present
- [ ] `<title>` tag present
- [ ] `<meta name="description">` present
- [ ] Open Graph tags for social sharing

**Analytics (if enabled):**
- [ ] Check Google Analytics dashboard for events
- [ ] Verify pageview tracking
- [ ] Verify custom event tracking (search, view_listing, etc.)

### 4. Security Verification

**RLS Policies (Test in Supabase SQL Editor):**
```sql
-- Test 1: Anonymous users can only see approved, non-hidden listings
SELECT COUNT(*) FROM listings
WHERE status = 'approved' AND is_hidden = false AND is_removed = false;

-- Test 2: Anonymous users cannot see pending listings
SELECT COUNT(*) FROM listings WHERE status = 'pending';
-- Should return 0 if RLS is working

-- Test 3: Users can only see their own messages
SELECT COUNT(*) FROM messages WHERE sender_user_id != auth.uid() AND receiver_user_id != auth.uid();
-- Should return 0 when run as authenticated user

-- Test 4: Only admins can access reports
SELECT COUNT(*) FROM reports;
-- Should return 0 for non-admin users
```

**Test Authentication:**
- [ ] Unauthenticated users cannot access `/my-listings`
- [ ] Unauthenticated users cannot access `/messages`
- [ ] Unauthenticated users cannot access `/admin/*`
- [ ] Non-admin users cannot access `/admin/*`

**Test API Endpoints:**
- [ ] Cannot create listing without auth token
- [ ] Cannot send message without auth token
- [ ] Cannot edit other users' listings
- [ ] Cannot read other users' messages

### 5. Performance Checks

**Page Load Speed:**
- [ ] Home page loads in < 3 seconds on 3G
- [ ] Images use lazy loading
- [ ] Static assets are cached (check browser DevTools)

**Lighthouse Audit (Target Scores):**
- Performance: 70+ mobile, 90+ desktop
- Accessibility: 90+
- Best Practices: 90+
- SEO: 90+

**Database Performance:**
- [ ] Listing search responds quickly
- [ ] Message loading is fast
- [ ] No N+1 query issues

### 6. WhatsApp Integration

**Test Support Links:**
- [ ] Floating WhatsApp button on desktop
- [ ] WhatsApp link in footer
- [ ] Pre-filled message includes "Hello TrustPoint, I need support"
- [ ] Number is correct: +233 542 224 630

### 7. Error Handling

**Test Error Cases:**
- [ ] 404 page for invalid routes
- [ ] Network error handling (turn off WiFi)
- [ ] Invalid listing ID shows error
- [ ] Empty search results show message
- [ ] Failed image upload shows error

## Monitoring & Alerts

### Set Up Monitoring

**Recommended Tools:**
- **Uptime Monitoring:** UptimeRobot, Pingdom, or StatusCake
  - Monitor: `https://trustpoint.gh`
  - Alert if down for > 5 minutes

- **Error Tracking:** Sentry or LogRocket
  - Track JavaScript errors
  - Track API errors
  - Monitor user sessions

- **Analytics:** Google Analytics 4
  - Track user behavior
  - Monitor conversion funnels
  - Set up goals (user registration, listing creation, etc.)

**Supabase Monitoring:**
- [ ] Enable email alerts for RLS policy errors
- [ ] Monitor database CPU/memory usage
- [ ] Set up backup schedule (daily recommended)
- [ ] Monitor storage usage (images)

### Key Metrics to Track

**Daily Metrics:**
- New user registrations
- New listings created
- Messages sent
- Search queries
- Most viewed listings

**Weekly Metrics:**
- Active users (logged in)
- Listing approval rate
- Support ticket volume
- Importer/seller application volume

**Monthly Metrics:**
- Total users
- Total listings
- User retention
- Most popular categories
- Most active regions

## Rollback Procedure

**If critical issues occur after deployment:**

### Option 1: Quick Rollback (Platform Hosting)
```bash
# Netlify/Vercel/Cloudflare
# Go to deployment dashboard
# Click "Rollback to previous deployment"
```

### Option 2: Manual Rollback (Custom Server)
```bash
# SSH into server
cd /var/www/trustpoint

# Revert to previous commit
git log --oneline  # Find previous working commit
git checkout <previous-commit-hash>

# Rebuild
npm install
npm run build

# Restart nginx
sudo systemctl restart nginx
```

### Option 3: Database Rollback
```bash
# If migration caused issue, revert it
# Login to Supabase dashboard > SQL Editor
# Run the down migration or manually revert changes
```

## Maintenance Schedule

### Daily Tasks
- Check error logs
- Monitor uptime
- Review new user registrations
- Review new listing submissions

### Weekly Tasks
- Process importer applications
- Process seller verification applications
- Review and respond to support tickets
- Review listing reports
- Database backup verification

### Monthly Tasks
- Review analytics and user growth
- Update content (featured importers, etc.)
- Security audit
- Dependency updates (patch versions)
- Performance optimization review

## Common Issues & Solutions

### Issue: Build fails with "Cannot find module"
**Solution:** Run `npm install` to ensure all dependencies are installed

### Issue: Environment variables not working
**Solution:** Ensure all `VITE_*` prefixed variables are set in platform config

### Issue: Images not loading
**Solution:**
1. Check Supabase storage bucket permissions
2. Verify RLS policies on `listing-images` bucket
3. Check CORS configuration

### Issue: Admin cannot login
**Solution:** Verify user role in database:
```sql
UPDATE users SET role = 'admin' WHERE email = 'admin@trustpoint.gh';
```

### Issue: Listings not appearing
**Solution:** Check listing status and visibility:
```sql
SELECT id, title, status, is_hidden, is_removed FROM listings WHERE status = 'approved';
```

### Issue: Messages not sending
**Solution:**
1. Check Realtime is enabled in Supabase
2. Verify RLS policies on messages table
3. Check browser console for WebSocket errors

### Issue: 404 on page refresh
**Solution:** Configure SPA redirects (see deployment steps)

## Support Contacts

**Technical Issues:**
- Supabase Dashboard: https://supabase.com/dashboard
- Deployment Platform Dashboard: [Your platform]

**Business Issues:**
- Email: support@trustpoint.gh
- WhatsApp: +233 542 224 630

## Success Criteria

**Deployment is successful when:**
- ✅ Build completes without errors
- ✅ All environment variables are set
- ✅ Home page loads successfully
- ✅ Users can register and login
- ✅ Users can create and view listings
- ✅ Users can send messages
- ✅ Admin can moderate content
- ✅ Mobile responsiveness verified
- ✅ SEO elements (sitemap, robots) accessible
- ✅ Security policies (RLS) verified
- ✅ No console errors on critical pages

**Post-Launch Checklist:**
- [ ] Deployment successful
- [ ] All verification tests passed
- [ ] Monitoring alerts configured
- [ ] Team notified of launch
- [ ] Social media announcement prepared
- [ ] Support team briefed
- [ ] Backup schedule confirmed

---

**Last Updated:** 2026-01-07
**Version:** 1.0
**Status:** ✅ Ready for Production Deployment
