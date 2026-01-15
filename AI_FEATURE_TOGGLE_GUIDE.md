# AI Description Feature - Enable/Disable Guide

## Current Status

🔴 **DISABLED** - The AI description generator is currently deactivated across TrustPoint.

## Quick Toggle (30 Seconds)

### To Enable AI Descriptions

1. Open `.env` file
2. Change this line:
   ```bash
   VITE_AI_DESCRIPTION_ENABLED=false
   ```
   to:
   ```bash
   VITE_AI_DESCRIPTION_ENABLED=true
   ```
3. Restart dev server OR rebuild for production:
   ```bash
   npm run dev  # For development
   # OR
   npm run build  # For production
   ```

### To Disable AI Descriptions

1. Open `.env` file
2. Change this line:
   ```bash
   VITE_AI_DESCRIPTION_ENABLED=true
   ```
   to:
   ```bash
   VITE_AI_DESCRIPTION_ENABLED=false
   ```
3. Restart dev server OR rebuild for production

---

## What Happens When Disabled

### Frontend Behavior
✅ **AI button completely hidden** - No broken UI elements
✅ **Description field works normally** - Manual input fully functional
✅ **Image upload unaffected** - Works as expected
✅ **Listing creation works** - No errors or issues
✅ **Listing editing works** - No errors or issues
✅ **Mobile compatible** - Same behavior on all devices

### Backend Behavior
✅ **Edge Function guarded** - Returns safe message if called
✅ **No API errors logged** - Clean error handling
✅ **No OpenAI API calls** - No costs incurred
✅ **No failed requests** - Returns 200 with disabled message

### What Still Works
- ✅ Create listing with manual descriptions
- ✅ Edit listing with manual descriptions
- ✅ Image upload and display
- ✅ All other marketplace features
- ✅ Existing listings with AI-generated descriptions

---

## Architecture Overview

### Feature Flag System

```
┌─────────────────────────────────────────────────────┐
│ .env file                                           │
│ VITE_AI_DESCRIPTION_ENABLED=false ◄── SINGLE FLAG  │
└────────────────┬────────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────────┐
│ /src/config/features.ts                             │
│ export const AI_DESCRIPTION_ENABLED = ...           │
└────────────────┬────────────────────────────────────┘
                 │
      ┌──────────┴──────────┐
      ▼                     ▼
┌─────────────┐    ┌──────────────────┐
│ Frontend    │    │ Edge Function    │
│ Component   │    │ (Backend)        │
│             │    │                  │
│ if (!flag)  │    │ if (!flag)       │
│   return    │    │   return 200     │
│   null;     │    │   with message   │
└─────────────┘    └──────────────────┘
```

### Files Modified

1. **/.env** - Feature flag definition
2. **/src/config/features.ts** - Feature flag export
3. **/src/components/AIDescriptionGenerator.tsx** - Component guard
4. **/supabase/functions/generate-product-description/index.ts** - API guard

---

## Testing Checklist

### When Disabled (Current State)

Test these scenarios to verify clean deactivation:

**Create Listing Page**:
- [ ] Upload image → No AI button appears
- [ ] Description field accepts manual input
- [ ] Can type freely in description
- [ ] No console errors
- [ ] No "How it works?" info panel
- [ ] Listing saves successfully

**Edit Listing Page**:
- [ ] No AI button appears
- [ ] Existing descriptions load correctly
- [ ] Can edit descriptions manually
- [ ] No console errors
- [ ] Listing saves successfully

**Mobile View**:
- [ ] Same behavior on mobile browsers
- [ ] No broken UI elements
- [ ] Description field works on touch devices

**Backend**:
- [ ] No OpenAI API calls in logs
- [ ] If Edge Function called (shouldn't be), returns safe message
- [ ] No errors in Supabase logs

### When Enabled

Test these scenarios after re-enabling:

**Create Listing Page**:
- [ ] Upload image → AI button appears
- [ ] Click "Generate Description with AI"
- [ ] Loading spinner shows
- [ ] Description generates successfully
- [ ] Description is editable
- [ ] Can save listing

**Edit Listing Page**:
- [ ] AI button appears with images
- [ ] Can regenerate descriptions
- [ ] Works same as Create Listing

**Backend**:
- [ ] OpenAI API called successfully
- [ ] Descriptions generated correctly
- [ ] Costs tracked in OpenAI dashboard

---

## Production Deployment

### Disable in Production

**Option 1: Environment Variable (Recommended)**

```bash
# On your hosting platform (Vercel, Netlify, etc.)
# Set environment variable:
VITE_AI_DESCRIPTION_ENABLED=false

# Then redeploy
```

**Option 2: Update .env and Redeploy**

```bash
# In .env file
VITE_AI_DESCRIPTION_ENABLED=false

# Commit and push
git add .env
git commit -m "Disable AI description feature"
git push origin main

# Or build and deploy manually
npm run build
# Upload dist/ folder to hosting
```

### Edge Function Configuration

If the frontend calls the Edge Function (it shouldn't when disabled, but as extra safety):

**Supabase Dashboard Method**:
1. Go to Supabase Dashboard
2. Navigate to Edge Functions → Secrets
3. Add secret:
   ```
   Name: AI_DESCRIPTION_ENABLED
   Value: false
   ```
4. Redeploy function:
   ```bash
   supabase functions deploy generate-product-description
   ```

**CLI Method**:
```bash
supabase secrets set AI_DESCRIPTION_ENABLED=false
supabase functions deploy generate-product-description
```

---

## Cost Management

### When Disabled
- ✅ **$0.00/month** - No OpenAI API calls
- ✅ **No usage** - Feature completely off
- ✅ **No surprise bills** - API key not used

### When Enabled
- **~$0.01-0.03 per description**
- **$10-50/month for 500-1,000 listings**
- Monitor usage: https://platform.openai.com/usage

### Budget Alerts (Recommended)

Even when disabled, set OpenAI budget alerts for safety:

1. Go to https://platform.openai.com/account/billing/overview
2. Set usage limits:
   - **Soft limit**: $25/month
   - **Hard limit**: $50/month
3. Add notification email

---

## Troubleshooting

### Issue: AI Button Still Shows After Disabling

**Solution**:
1. Check `.env` file - Is flag set to `false`?
2. Restart dev server:
   ```bash
   # Stop server (Ctrl+C)
   npm run dev
   ```
3. Hard refresh browser:
   ```
   Ctrl + Shift + R (Windows/Linux)
   Cmd + Shift + R (Mac)
   ```
4. Clear browser cache if issue persists

### Issue: Console Errors After Disabling

**Check**:
- Browser console for errors
- Network tab for failed API calls

**Solution**:
- If seeing errors, the component may not be properly checking the flag
- Verify `/src/components/AIDescriptionGenerator.tsx` has:
  ```typescript
  if (!AI_DESCRIPTION_ENABLED) {
    return null;
  }
  ```

### Issue: Build Fails After Changes

**Solution**:
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Try build again
npm run build
```

### Issue: Feature Enabled But Not Working

**Check**:
1. OpenAI API key set in Supabase?
   ```bash
   supabase secrets list
   # Should show: OPENAI_API_KEY
   ```
2. Edge Function deployed?
   ```bash
   supabase functions list
   # Should show: generate-product-description
   ```
3. Flag set correctly in `.env`?
   ```bash
   VITE_AI_DESCRIPTION_ENABLED=true  # Must be 'true'
   ```

---

## Re-Enable Checklist

Before re-enabling the AI feature, ensure:

### Prerequisites
- [ ] OpenAI API key obtained
- [ ] API key added to Supabase secrets
- [ ] Edge Function deployed
- [ ] Budget alerts configured in OpenAI
- [ ] Testing plan ready

### Steps to Re-Enable

1. **Update Environment Variable**
   ```bash
   # In .env
   VITE_AI_DESCRIPTION_ENABLED=true
   ```

2. **Restart Application**
   ```bash
   npm run dev  # Development
   # OR
   npm run build  # Production
   ```

3. **Verify Edge Function**
   ```bash
   # Check it's deployed
   supabase functions list

   # If not, deploy it
   supabase functions deploy generate-product-description
   ```

4. **Test Functionality**
   - [ ] AI button appears after image upload
   - [ ] Click button generates description
   - [ ] Description is editable
   - [ ] Listing saves successfully
   - [ ] No console errors

5. **Monitor Costs**
   - Check OpenAI usage dashboard daily for first week
   - Verify costs align with expectations
   - Adjust budget alerts if needed

### Rollback Plan

If issues occur after enabling:

1. **Immediate Rollback**
   ```bash
   # Set flag to false
   VITE_AI_DESCRIPTION_ENABLED=false

   # Restart
   npm run dev
   ```

2. **Check Logs**
   ```bash
   # View Edge Function logs
   supabase functions logs generate-product-description

   # Check browser console for errors
   ```

3. **Fix Issues**
   - Review error messages
   - Check API key validity
   - Verify OpenAI account status
   - Test with different images

4. **Re-test Before Re-enabling**

---

## FAQ

### Q: Will disabling affect existing listings with AI descriptions?
**A:** No. Existing listings keep their descriptions unchanged. Only the generation feature for new descriptions is disabled.

### Q: Can users still manually write descriptions when disabled?
**A:** Yes! Manual description entry works normally - users just won't see the AI generate button.

### Q: Will this break the mobile app?
**A:** No. The mobile app uses the same Edge Function. When disabled, it simply won't show the AI button. All other functionality works normally.

### Q: Do I need to redeploy the Edge Function when toggling?
**A:** Not required. The frontend won't call it when disabled. However, as best practice, you can set the `AI_DESCRIPTION_ENABLED` secret in Supabase and redeploy for extra safety.

### Q: What happens if someone directly calls the Edge Function when disabled?
**A:** The Edge Function checks the flag and returns a safe 200 response with message: "AI description service is currently disabled."

### Q: Will I still be charged by OpenAI when disabled?
**A:** No. When disabled, the Edge Function isn't called, so no OpenAI API requests are made and no charges occur.

### Q: Can I enable/disable per environment (dev vs prod)?
**A:** Yes! Use different `.env` files:
- `.env.development` - For local development
- `.env.production` - For production builds

### Q: How long does it take to enable/disable?
**A:** ~30 seconds. Change the flag, restart/rebuild, and it's active.

---

## Support Resources

### Documentation
- **This Guide**: Feature toggle instructions
- **Setup Guide**: `/AI_SETUP_QUICKSTART.md`
- **Technical Docs**: `/AI_DESCRIPTION_FEATURE.md`
- **Feature Summary**: `/AI_FEATURE_SUMMARY.md`

### External Resources
- **OpenAI Status**: https://status.openai.com
- **OpenAI Usage**: https://platform.openai.com/usage
- **Supabase Docs**: https://supabase.com/docs/guides/functions

---

## Version History

| Date | Version | Status | Notes |
|------|---------|--------|-------|
| 2025-01-08 | 1.0 | ✅ Disabled | Initial implementation, currently deactivated |

---

## Quick Reference Card

```bash
# ============================================
#  AI DESCRIPTION FEATURE - QUICK COMMANDS
# ============================================

# DISABLE (Current State)
# ────────────────────────────────────────────
# In .env:
VITE_AI_DESCRIPTION_ENABLED=false

# Then restart:
npm run dev

# ENABLE
# ────────────────────────────────────────────
# In .env:
VITE_AI_DESCRIPTION_ENABLED=true

# Then restart:
npm run dev

# CHECK STATUS
# ────────────────────────────────────────────
# Look for AI button on Create Listing page
# after uploading an image
# - Not visible = Disabled ✓
# - Visible = Enabled ✓

# VERIFY BUILD
# ────────────────────────────────────────────
npm run build
# Should complete without errors

# MONITOR COSTS
# ────────────────────────────────────────────
# Visit: https://platform.openai.com/usage
```

---

## Summary

✅ **AI Description Feature is DISABLED**
✅ **Single flag controls everything**: `VITE_AI_DESCRIPTION_ENABLED`
✅ **Safe deactivation**: No broken UI, no errors
✅ **Easy to re-enable**: Change flag and restart
✅ **Cost-safe**: No OpenAI charges when disabled
✅ **Full functionality preserved**: Listings work normally

**To enable**: Change flag to `true` and restart
**To disable**: Change flag to `false` and restart

That's it! Simple, safe, reversible.
