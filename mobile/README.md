# TrustPoint Mobile App

A production-ready React Native mobile application for TrustPoint - Ghana's Trusted Marketplace.

## Features

- **User Authentication**: Secure email/password authentication with session persistence
- **Listings Browse**: View and search marketplace listings
- **Real-time Messaging**: Two-way chat with typing indicators and read receipts
- **Seller Features**: Create, edit, and manage listings
- **Admin Panel**: Mobile-optimized admin dashboard for moderation
- **Push Notifications**: Real-time alerts for messages and updates
- **Offline Support**: Cached data for better performance

## Tech Stack

- **Framework**: React Native with Expo
- **Navigation**: React Navigation (Bottom Tabs + Stack + Drawer)
- **State Management**: TanStack Query (React Query)
- **Backend**: Supabase (PostgreSQL + Realtime + Auth + Storage)
- **UI**: Custom theme matching TrustPoint brand (Navy, Gold, Teal)

## Prerequisites

- Node.js 18+ and npm
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac only) or Android Emulator
- Physical device for testing push notifications

## Installation

1. **Clone the repository and navigate to mobile directory**:
   ```bash
   cd mobile
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Supabase credentials:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

## Running the App

### Development Mode

Start the Expo development server:
```bash
npm start
```

Then choose your platform:
- Press `a` for Android emulator
- Press `i` for iOS simulator (Mac only)
- Scan QR code with Expo Go app on physical device

### Platform-Specific Commands

```bash
npm run android   # Run on Android
npm run ios       # Run on iOS
npm run web       # Run in web browser (limited functionality)
```

## Project Structure

```
mobile/
├── App.tsx                      # App entry point
├── src/
│   ├── components/              # Reusable UI components
│   ├── navigation/              # Navigation configuration
│   │   ├── RootNavigator.tsx   # Main navigation router
│   │   ├── AuthNavigator.tsx   # Auth flow navigation
│   │   ├── MainNavigator.tsx   # Bottom tabs + stacks
│   │   └── AdminNavigator.tsx  # Admin drawer navigation
│   ├── screens/                 # Screen components
│   │   ├── auth/               # Login, Register
│   │   ├── main/               # Home, Messages, Profile, etc.
│   │   └── admin/              # Admin screens
│   ├── services/                # API & business logic
│   │   ├── supabase.ts         # Supabase client
│   │   ├── auth.tsx            # Authentication context
│   │   ├── notifications.tsx   # Push notifications
│   │   └── api.ts              # API functions
│   ├── types/                   # TypeScript types
│   ├── theme/                   # Colors, spacing, styles
│   ├── hooks/                   # Custom React hooks
│   └── utils/                   # Helper functions
├── assets/                      # Images, icons, fonts
└── app.json                     # Expo configuration
```

## Key Screens

### Public/Buyer Screens
- **Home**: Browse featured listings
- **Search**: Filter by category, region, keyword
- **Listing Detail**: View product details, contact seller
- **Messages**: Real-time conversations
- **Profile**: User account management

### Seller Screens
- **Create Listing**: Add new items with photos
- **My Listings**: Manage your active listings
- **Edit Listing**: Update product information

### Admin Screens (Drawer Navigation)
- **Dashboard**: Overview stats
- **Reports**: Moderate reported listings
- **Support Tickets**: Handle user support
- **Listings**: Approve/reject pending listings
- **Users**: User management
- **Analytics**: Usage statistics

## Building for Production

### Configure EAS (Expo Application Services)

1. **Install EAS CLI**:
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo**:
   ```bash
   eas login
   ```

3. **Configure your project**:
   ```bash
   eas build:configure
   ```

### Build Android APK/AAB

```bash
# Build APK for internal testing
eas build --platform android --profile preview

# Build AAB for Google Play Store
eas build --platform android --profile production
```

### Build iOS App

```bash
# Build for TestFlight/App Store
eas build --platform ios --profile production
```

## Push Notifications Setup

### Android (Firebase Cloud Messaging)

1. Create Firebase project at https://console.firebase.google.com
2. Download `google-services.json`
3. Place in `mobile/` directory
4. Configure in `app.json`:
   ```json
   {
     "android": {
       "googleServicesFile": "./google-services.json"
     }
   }
   ```

### iOS (Apple Push Notification service)

1. Configure in Apple Developer Portal
2. Generate push notification certificate
3. Upload to Expo:
   ```bash
   eas credentials
   ```

## Deployment Checklist

### Pre-Launch

- [ ] Test on physical Android devices (multiple screen sizes)
- [ ] Test on physical iOS devices (iPhone)
- [ ] Verify all API endpoints work with production backend
- [ ] Test push notifications on real devices
- [ ] Enable crash reporting (Sentry/Bugsnag)
- [ ] Set up analytics tracking
- [ ] Review and accept app store guidelines

### Android (Google Play Store)

- [ ] Build signed AAB: `eas build --platform android --profile production`
- [ ] Create app listing in Google Play Console
- [ ] Upload screenshots (phone + tablet)
- [ ] Write app description (see below)
- [ ] Set content rating
- [ ] Submit for review

### iOS (Apple App Store)

- [ ] Enroll in Apple Developer Program ($99/year)
- [ ] Build IPA: `eas build --platform ios --profile production`
- [ ] Create app in App Store Connect
- [ ] Upload screenshots (all required sizes)
- [ ] Write app description (see below)
- [ ] Submit for review

## App Store Listing

### App Name
**TrustPoint - Ghana Marketplace**

### Short Description (80 chars)
Buy and sell trusted imported goods across Ghana with verified sellers

### Full Description

TrustPoint is Ghana's most trusted marketplace for buying and selling quality imported goods.

**For Buyers:**
- Browse thousands of verified listings
- Chat directly with sellers
- Find items already in Ghana
- Report suspicious listings
- Safe and secure transactions

**For Sellers:**
- List your products for free
- Reach buyers across Ghana
- Manage listings easily
- Get verified seller status
- Real-time messaging with buyers

**Trust & Safety:**
- Verified Importer badges
- Verified Seller badges
- Secure in-app messaging
- Report system for fraud protection
- Admin-moderated listings

**Categories:**
Electronics, Fashion, Home & Garden, Vehicles, Sports, Health & Beauty, Toys & Games, Books, and more.

Download TrustPoint today and join Ghana's growing community of trusted buyers and sellers!

### Keywords
marketplace, ghana, buy, sell, trusted, verified, imported, goods, shopping, classifieds

### Privacy Policy
Link to: https://trustpoint.gh/privacy

### Terms of Service
Link to: https://trustpoint.gh/terms

### App Permissions Justifications

**Camera**: Required to take photos of items you're selling
**Photo Library**: Required to select existing photos for your listings
**Notifications**: Receive alerts when you get messages or listing updates
**Internet**: Required to browse listings and communicate with users

### Category
**Primary**: Shopping
**Secondary**: Lifestyle

### Content Rating
Rated for Everyone

## Troubleshooting

### Common Issues

**App won't start**:
```bash
# Clear cache and restart
expo start -c
```

**Build fails**:
```bash
# Clear node modules and reinstall
rm -rf node_modules
npm install
```

**Supabase connection issues**:
- Verify environment variables in `.env`
- Check Supabase project is active
- Confirm RLS policies allow mobile access

**Push notifications not working**:
- Must test on physical device (not simulator)
- Verify permissions granted
- Check Firebase/APNS configuration

## API Integration

The mobile app uses the same Supabase backend as the web app. All database tables, RLS policies, and edge functions are shared.

### Authentication Flow
1. User signs in via Supabase Auth
2. Session token stored securely in device keychain
3. Token auto-refreshes on API calls
4. User profile fetched from `users` table

### Real-time Features
- Messages use Supabase Realtime subscriptions
- Typing indicators via presence channels
- Read receipts updated instantly
- Online/offline status tracking

## Performance Optimization

### Images
- Images lazy loaded in lists
- Cached after first load
- Compressed before upload

### Data
- TanStack Query caches API responses
- Stale data shown while refetching
- Optimistic updates for better UX

### Network
- Retry failed requests automatically
- Queue messages when offline
- Sync when connection restored

## Security

- **Auth tokens**: Stored in secure keychain (iOS) / KeyStore (Android)
- **API calls**: Authenticated with Supabase RLS
- **Sensitive data**: Never stored in AsyncStorage
- **HTTPS**: All API communication encrypted

## Support

For issues or questions:
- Email: support@trustpoint.gh
- WhatsApp: [Add WhatsApp number]
- In-app Help & Support section

## License

Proprietary - All rights reserved by TrustPoint Ghana

---

**Version**: 1.0.0
**Last Updated**: January 2026
