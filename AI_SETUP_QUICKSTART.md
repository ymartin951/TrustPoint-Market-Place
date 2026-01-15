# AI Product Description Generator - Quick Setup

## ⚠️ Current Status: DISABLED

The AI description feature is currently **deactivated** via feature flag.

**To enable**: Change `VITE_AI_DESCRIPTION_ENABLED=false` to `true` in `.env` file, then follow this setup guide.

**Toggle guide**: See `/AI_FEATURE_TOGGLE_GUIDE.md`

---

Get the AI description feature running in **5 minutes**!

## Prerequisites

- [ ] TrustPoint project running
- [ ] Supabase project configured
- [ ] OpenAI account (free tier works)

## Step 1: Get OpenAI API Key (2 minutes)

1. Go to https://platform.openai.com/signup
2. Create account or sign in
3. Navigate to **API Keys**: https://platform.openai.com/api-keys
4. Click **"Create new secret key"**
5. Name it: `TrustPoint-AI-Descriptions`
6. Copy the key (starts with `sk-`)
7. **IMPORTANT**: Save it securely - you won't see it again!

### Pricing
- **GPT-4o Vision**: ~$0.01-0.03 per description
- **Free tier**: $5 credit for new accounts
- **Estimated cost**: $10-50/month for 500-1000 listings

## Step 2: Configure Supabase (1 minute)

### Option A: Via Supabase Dashboard (Recommended)

1. Go to your Supabase project: https://supabase.com/dashboard
2. Select your TrustPoint project
3. Navigate to **Project Settings** (gear icon bottom left)
4. Go to **Edge Functions** section
5. Click **"Manage secrets"** or **"Add secret"**
6. Add new secret:
   ```
   Name: OPENAI_API_KEY
   Value: sk-your-actual-api-key-here
   ```
7. Click **"Save"**

### Option B: Via Supabase CLI

```bash
# Install Supabase CLI if not already installed
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Set the secret
supabase secrets set OPENAI_API_KEY=sk-your-actual-api-key-here
```

## Step 3: Deploy Edge Function (2 minutes)

### Using Supabase CLI

```bash
# Navigate to project root
cd /path/to/trustpoint

# Deploy the function
supabase functions deploy generate-product-description

# Expected output:
# Deploying generate-product-description (project: your-project)
# Deployed successfully!
```

### Verify Deployment

```bash
# Test the function is live
curl -X POST \
  https://your-project-ref.supabase.co/functions/v1/generate-product-description \
  -H "Authorization: Bearer YOUR_SUPABASE_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"imageUrl": "https://example.com/test.jpg"}'
```

## Step 4: Test in UI (30 seconds)

1. Open TrustPoint in browser
2. Login to your account
3. Go to **"Create Listing"** page
4. Upload a product image (any clear photo)
5. Scroll to **"Description"** field
6. Click **"Generate Description with AI"** button
7. Wait 3-5 seconds
8. AI-generated description should appear! ✨

## Troubleshooting

### ❌ "AI service not configured"

**Problem**: Edge Function can't find OpenAI API key

**Solution**:
```bash
# Verify secret is set
supabase secrets list

# Should show: OPENAI_API_KEY

# If not, set it again:
supabase secrets set OPENAI_API_KEY=sk-your-key-here
```

### ❌ "Failed to generate description"

**Possible causes**:
1. **Invalid API key**
   - Check key starts with `sk-`
   - Verify it's active in OpenAI dashboard
   - Check if free credits expired

2. **Rate limit exceeded**
   - Wait a few minutes
   - Check OpenAI usage dashboard

3. **Network error**
   - Check internet connection
   - Try again in a few seconds

**Debug steps**:
```bash
# View function logs
supabase functions logs generate-product-description --tail

# Look for error messages
```

### ❌ Button doesn't appear

**Problem**: AI button not showing

**Check**:
- [ ] Image uploaded successfully?
- [ ] Browser cache cleared?
- [ ] Latest code deployed?

**Solution**:
```bash
# Hard refresh browser
Ctrl + Shift + R (Windows/Linux)
Cmd + Shift + R (Mac)

# Or clear cache and reload
```

### ❌ Slow response (>10 seconds)

**Possible causes**:
- Large image file (>5MB)
- OpenAI API slow response
- Network latency

**Solutions**:
- Compress images before upload
- Check OpenAI status: https://status.openai.com
- Wait and retry

## Verify Everything Works

### Checklist

- [ ] OpenAI API key obtained
- [ ] Secret added to Supabase
- [ ] Edge Function deployed
- [ ] Tested on Create Listing page
- [ ] Description generated successfully
- [ ] Description is editable
- [ ] Can save listing with AI description

### Expected Behavior

✅ **When working correctly**:
1. Upload image → AI button appears
2. Click button → "Generating..." spinner
3. After 3-5 seconds → Description fills textarea
4. Description is fully editable
5. Can regenerate or write manually

## Cost Monitoring

### Set Budget Alerts

1. Go to https://platform.openai.com/account/billing/overview
2. Set **usage limits**:
   - Soft limit: $25/month
   - Hard limit: $50/month
3. Add notification email
4. OpenAI will alert you when approaching limits

### Monitor Usage

```bash
# Check OpenAI dashboard
https://platform.openai.com/usage

# View by:
- Requests per day
- Cost per model
- Token usage
```

### Estimated Costs

| Listings/Month | Estimated Cost |
|----------------|----------------|
| 100            | $2-5           |
| 500            | $10-25         |
| 1,000          | $20-50         |
| 2,000          | $40-100        |

## Mobile App Setup

The mobile app will use the **same Edge Function** - no extra setup needed!

Just ensure the Edge Function is deployed, and mobile API calls will work automatically.

## Next Steps

### Recommended

1. **Test with various product types**:
   - Electronics (phones, laptops)
   - Fashion (shoes, clothes)
   - Home items (furniture, appliances)

2. **Gather user feedback**:
   - Do sellers find descriptions helpful?
   - Do they edit them significantly?
   - Are descriptions accurate?

3. **Monitor API costs**:
   - Check OpenAI dashboard weekly
   - Adjust budget alerts as needed
   - Consider rate limiting if costs high

### Optional Enhancements

1. **Add rate limiting** (prevent abuse):
   ```typescript
   // In Edge Function
   // Allow 10 generations per user per hour
   ```

2. **Cache descriptions** (reduce costs):
   ```typescript
   // Store generated descriptions
   // Reuse for similar products
   ```

3. **Track analytics**:
   ```typescript
   trackEvent('ai_description_generated', {
     category: listing.category,
     success: true,
   });
   ```

## Support Resources

### Documentation
- **Full Guide**: `/AI_DESCRIPTION_FEATURE.md`
- **OpenAI Docs**: https://platform.openai.com/docs
- **Supabase Edge Functions**: https://supabase.com/docs/guides/functions

### Getting Help

**OpenAI Issues**:
- Status page: https://status.openai.com
- Support: https://help.openai.com

**Supabase Issues**:
- Docs: https://supabase.com/docs
- Discord: https://discord.supabase.com
- Support: support@supabase.com

**TrustPoint Issues**:
- Check `/AI_DESCRIPTION_FEATURE.md`
- Review Edge Function logs
- Test with curl command above

## Success! 🎉

If you made it here and everything works, congratulations!

Your sellers can now generate professional product descriptions with a single click.

### What You've Achieved

✅ AI-powered description generator
✅ Secure API key management
✅ Working Edge Function deployment
✅ Mobile-ready infrastructure
✅ Cost-effective implementation

### Share Feedback

Did this guide help? Found an issue? Let us know!

---

**Time to setup**: ~5 minutes
**Cost**: $0-50/month depending on usage
**Value**: Infinite (better listings = more sales!)
