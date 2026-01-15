# TrustPoint Mobile - Deployment Guide

Complete guide for deploying TrustPoint mobile app to Android and iOS app stores.

## Prerequisites

- Expo account (free): https://expo.dev
- EAS CLI installed globally
- Apple Developer Account ($99/year) for iOS
- Google Play Developer Account ($25 one-time) for Android

## Step 1: Configure EAS

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Initialize EAS in your project
cd mobile
eas build:configure
```

This creates `eas.json` with build profiles.

## Step 2: Update app.json

Ensure all required fields are set:

```json
{
  "expo": {
    "name": "TrustPoint",
    "slug": "trustpoint-gh",
    "version": "1.0.0",
    "ios": {
      "bundleIdentifier": "com.trustpoint.gh",
      "buildNumber": "1"
    },
    "android": {
      "package": "com.trustpoint.gh",
      "versionCode": 1
    }
  }
}
```

## Step 3: Build Android APK/AAB

### Internal Testing (APK)

```bash
eas build --platform android --profile preview
```

Download APK and install on Android device for testing.

### Production (AAB for Play Store)

```bash
eas build --platform android --profile production
```

This creates an Android App Bundle (.aab) for Google Play Store.

## Step 4: Build iOS IPA

```bash
eas build --platform ios --profile production
```

You'll be prompted to set up:
- Apple Developer credentials
- Push notification certificates
- Provisioning profiles

EAS handles this automatically.

## Step 5: Submit to Google Play Store

### First-Time Setup

1. Go to https://play.google.com/console
2. Create developer account ($25 one-time fee)
3. Create new app
4. Fill in app details

### App Listing Information

**App Name**: TrustPoint - Ghana Marketplace

**Short Description** (80 chars):
```
Buy and sell trusted imported goods across Ghana with verified sellers
```

**Full Description** (4000 chars max):
```
TrustPoint is Ghana's most trusted marketplace for buying and selling quality imported goods.

🛍️ FOR BUYERS:
• Browse thousands of verified listings
• Chat directly with sellers in real-time
• Find items already in Ghana - no shipping delays
• Report suspicious listings for community safety
• Secure transaction guidelines

📦 FOR SELLERS:
• List your products for free
• Reach buyers across all 16 regions of Ghana
• Manage listings easily from your phone
• Get verified seller/importer status
• Real-time messaging with interested buyers
• Track your listing performance

🛡️ TRUST & SAFETY:
• Verified Importer badges for trusted businesses
• Verified Seller identity confirmation
• Secure in-app messaging system
• Community report system for fraud protection
• Admin-moderated listings before going live
• Safety tips for safe transactions

📱 FEATURES:
• Browse by category or region
• Advanced search and filters
• Real-time chat with typing indicators
• Push notifications for new messages
• Image upload for your listings
• Offline support for browsing

🏷️ CATEGORIES:
Electronics • Fashion • Home & Garden • Vehicles • Sports Equipment • Health & Beauty • Toys & Games • Books • and more...

Download TrustPoint today and join Ghana's growing community of trusted buyers and sellers!
```

**Category**: Shopping

**Tags**:
- marketplace
- ghana
- buy
- sell
- shopping
- classifieds
- trusted
- verified

### Screenshots Required

Upload screenshots for:
- Phone (1080 x 1920 or higher)
- 7-inch tablet (1024 x 600 or higher)
- 10-inch tablet (1920 x 1200 or higher)

Take screenshots of:
1. Home screen with listings
2. Listing detail view
3. Messages/Chat screen
4. Search/Filter screen
5. Profile screen

### Graphic Assets

**App Icon** (512 x 512 PNG):
- Upload icon with transparent background

**Feature Graphic** (1024 x 500 PNG):
- Promotional banner for Play Store

### Store Listing

- **Target Age**: Everyone
- **Contains Ads**: No
- **In-app purchases**: No

### Content Rating

Complete questionnaire:
- App contains user-generated content
- App has communication features (chat)
- Result: Rated for Everyone with content rating notices

### Privacy Policy

URL: `https://trustpoint.gh/privacy`

### Data Safety

Declare collected data:
- Location (optional, for region selection)
- Personal info (name, email, phone)
- Photos (for listing images)
- Messages (in-app chat)

All data encrypted in transit.

### Upload AAB

1. In Play Console, go to Production
2. Create new release
3. Upload the .aab file from EAS build
4. Add release notes
5. Submit for review

## Step 6: Submit to Apple App Store

### First-Time Setup

1. Enroll in Apple Developer Program ($99/year)
2. Go to https://appstoreconnect.apple.com
3. Create new app
4. Configure App Store listing

### App Information

**App Name**: TrustPoint - Ghana Marketplace

**Subtitle** (30 chars):
```
Trusted Ghana Marketplace
```

**Promotional Text** (170 chars):
```
Ghana's #1 marketplace for trusted imported goods. Buy and sell with confidence. Verified sellers, secure messaging, items in Ghana ready to ship today!
```

**Description** (4000 chars max):
Use same as Android full description above.

**Keywords** (100 chars max):
```
marketplace,ghana,shopping,buy,sell,trusted,verified,goods,classifieds,africa
```

**Category**: Shopping

### Screenshots Required

iPhone:
- 6.7" Display (1290 x 2796): iPhone 15 Pro Max
- 6.5" Display (1284 x 2778): iPhone 12/13/14 Pro Max
- 5.5" Display (1242 x 2208): iPhone 8 Plus

iPad:
- 12.9" Display (2048 x 2732): iPad Pro

Take same screenshots as Android.

### App Preview Video (Optional but Recommended)

30-second video showcasing:
1. Browsing listings
2. Viewing product details
3. Sending message to seller
4. Creating a listing

### Version Information

- **Version**: 1.0.0
- **Copyright**: 2026 TrustPoint Ghana
- **Age Rating**: 4+ (No objectionable content)

### Review Information

**Contact Information**:
- First Name: [Your name]
- Last Name: [Your name]
- Phone: [Support phone]
- Email: support@trustpoint.gh

**Demo Account** (for app reviewers):
- Username: reviewer@test.com
- Password: [Create demo account]

**Notes**:
```
TrustPoint is a marketplace app for Ghana.

Key features to test:
1. Browse listings without login
2. Sign in with provided credentials
3. Send test message to seller
4. View your profile

Admin features require admin account (available upon request).

No payment processing is integrated - transactions happen offline.
```

### Upload IPA

```bash
# Build and submit in one command
eas submit --platform ios --latest
```

Or manually:
1. Download IPA from EAS build
2. Use Transporter app to upload to App Store Connect
3. Process build (takes 10-30 minutes)
4. Submit for review

## Step 7: App Review Process

### Android (Google Play)

- **Review time**: 1-7 days typically
- **Common rejections**:
  - Privacy policy not accessible
  - Screenshots don't match app
  - Permissions not justified

### iOS (Apple App Store)

- **Review time**: 1-3 days typically
- **Common rejections**:
  - Missing demo account
  - Privacy policy issues
  - Metadata doesn't match app
  - Crashes during review

## Step 8: Post-Approval

### Android

1. Release to production
2. Monitor crash reports in Play Console
3. Respond to user reviews
4. Track installs and ratings

### iOS

1. Release app or schedule auto-release
2. Monitor in App Store Connect
3. Track downloads and crashes
4. Respond to reviews

## Step 9: Updates

When releasing updates:

1. **Increment version**:
   ```json
   {
     "version": "1.0.1",
     "ios": { "buildNumber": "2" },
     "android": { "versionCode": 2 }
   }
   ```

2. **Build**:
   ```bash
   eas build --platform all --profile production
   ```

3. **Submit**:
   ```bash
   eas submit --platform all --latest
   ```

4. **Add release notes** describing changes

## Monitoring & Analytics

### Crash Reporting

Install Sentry:
```bash
npm install @sentry/react-native
```

### Analytics

Use existing web analytics endpoint or add:
```bash
npm install expo-firebase-analytics
```

### Performance

Monitor with:
- Firebase Performance Monitoring
- Expo Application Services (EAS) insights

## Rollback Plan

If critical bug after release:

1. **Quick fix**:
   - Fix bug
   - Increment build number
   - Fast-track review (request expedited review)

2. **Emergency**:
   - Remove from store temporarily (Android only)
   - Roll back server changes if needed
   - Communicate with users via in-app message

## Checklist

- [ ] App tested on real Android device
- [ ] App tested on real iPhone
- [ ] All features working with production backend
- [ ] Push notifications working
- [ ] Privacy policy live and linked
- [ ] Terms of service live and linked
- [ ] Screenshots prepared (both platforms)
- [ ] App icons ready (all sizes)
- [ ] Store listing text written
- [ ] Demo account created for reviewers
- [ ] Support contact info ready
- [ ] EAS builds successful
- [ ] Submitted to Play Store
- [ ] Submitted to App Store
- [ ] Monitoring/crash reporting configured

## Support

For deployment issues:
- Expo Docs: https://docs.expo.dev
- EAS Docs: https://docs.expo.dev/eas
- React Native Community: https://reactnative.dev/community/overview

---

Good luck with your launch! 🚀
