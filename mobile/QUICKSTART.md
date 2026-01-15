# TrustPoint Mobile - Quick Start Guide

Get the TrustPoint mobile app running in **under 10 minutes**!

## Prerequisites

Before you begin, ensure you have:
- [ ] Node.js 18 or higher installed
- [ ] npm or yarn package manager
- [ ] An iOS simulator (Mac) or Android emulator setup
- [ ] Expo Go app on your physical device (optional)

## Step 1: Install Expo CLI (2 minutes)

```bash
npm install -g expo-cli
```

## Step 2: Navigate to Mobile Directory (10 seconds)

```bash
cd mobile
```

## Step 3: Install Dependencies (2 minutes)

```bash
npm install
```

## Step 4: Configure Environment (1 minute)

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and add your Supabase credentials:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```

   **Where to find these**:
   - Login to your Supabase project
   - Go to Settings → API
   - Copy Project URL and anon/public key

## Step 5: Start the App (30 seconds)

```bash
npm start
```

This opens the Expo Dev Tools in your browser.

## Step 6: Run on Device

Choose your preferred method:

### Option A: Physical Device (Easiest)

1. Install **Expo Go** from:
   - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Scan the QR code from terminal with:
   - **iOS**: Camera app
   - **Android**: Expo Go app

3. App loads on your device! 🎉

### Option B: iOS Simulator (Mac Only)

Press `i` in terminal or click "Run on iOS simulator" in browser.

### Option C: Android Emulator

Press `a` in terminal or click "Run on Android device/emulator" in browser.

## What You'll See

1. **Splash Screen**: TrustPoint logo
2. **Login Screen**: Navy blue background with gold accents
3. **Home Screen**: After logging in, browse marketplace listings

## Test Accounts

Use these credentials to test different roles:

**Regular User**:
- Email: `test@trustpoint.gh`
- Password: `Test123!`

**Admin User**:
- Email: `admin@trustpoint.gh`
- Password: `Admin123!`

*(Create these accounts in your Supabase dashboard first)*

## Quick Troubleshooting

### "Cannot connect to Metro bundler"
```bash
# Clear cache and restart
npm start -- --clear
```

### "Unable to resolve module"
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

### "Supabase connection error"
- Verify `.env` file exists
- Check Supabase URL and key are correct
- Ensure Supabase project is active (not paused)

### Build errors
```bash
# Update Expo
npm install expo@latest

# Reinstall dependencies
npm install
```

## Next Steps

### 1. Customize Branding (5 minutes)

Replace placeholder assets:
```
assets/
├── icon.png          # 1024x1024px app icon
├── splash.png        # 1284x2778px splash screen
└── adaptive-icon.png # 1024x1024px Android icon
```

### 2. Enable Push Notifications (15 minutes)

Follow the [Push Notifications Setup](./README.md#push-notifications-setup) section in README.

### 3. Build Production App (30 minutes)

When ready to deploy:

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure
eas build:configure

# Build for Android
eas build --platform android --profile production

# Build for iOS
eas build --platform ios --profile production
```

## Common Tasks

### Add a New Screen

1. Create screen file:
   ```typescript
   // src/screens/main/MyNewScreen.tsx
   import React from 'react';
   import { View, Text } from 'react-native';

   export function MyNewScreen() {
     return (
       <View>
         <Text>My New Screen</Text>
       </View>
     );
   }
   ```

2. Add to navigator:
   ```typescript
   // src/navigation/MainNavigator.tsx
   import { MyNewScreen } from '../screens/main/MyNewScreen';

   // In stack navigator:
   <Stack.Screen
     name="MyNewScreen"
     component={MyNewScreen}
     options={{ title: 'My New Screen' }}
   />
   ```

3. Navigate to it:
   ```typescript
   navigation.navigate('MyNewScreen');
   ```

### Fetch Data from API

```typescript
import { useQuery } from '@tanstack/react-query';
import { listingsApi } from '../services/api';

function MyScreen() {
  const { data, isLoading } = useQuery({
    queryKey: ['listings'],
    queryFn: () => listingsApi.getAll(),
  });

  if (isLoading) return <Text>Loading...</Text>;

  return <FlatList data={data} ... />;
}
```

### Add Real-time Subscriptions

```typescript
useEffect(() => {
  const subscription = messagesApi.subscribeToMessages(
    listingId,
    (newMessage) => {
      // Handle new message
    }
  );

  return () => subscription.unsubscribe();
}, [listingId]);
```

## Development Tips

### Hot Reload

Changes to code auto-reload on device:
- **Fast Refresh**: Component-level reload
- **Full Reload**: Press `r` in terminal

### Debugging

Press `j` in terminal to open Chrome DevTools.

### View Logs

All console.log output appears in terminal.

### Reset Everything

```bash
# Clear Expo cache
expo start -c

# Reset Metro bundler
rm -rf node_modules/.cache

# Nuclear option: Fresh install
rm -rf node_modules
rm package-lock.json
npm install
```

## Folder Structure Quick Reference

```
mobile/
├── App.tsx              ← Main entry point
├── app.json             ← Expo configuration
├── package.json         ← Dependencies
│
└── src/
    ├── screens/         ← All screens here
    ├── components/      ← Reusable UI components
    ├── services/        ← API logic
    ├── navigation/      ← Routes configuration
    ├── theme/           ← Colors & styles
    └── types/           ← TypeScript types
```

## Resources

- **Expo Docs**: https://docs.expo.dev
- **React Native Docs**: https://reactnative.dev
- **React Navigation**: https://reactnavigation.org
- **TanStack Query**: https://tanstack.com/query
- **Supabase Docs**: https://supabase.com/docs

## Getting Help

**Stuck? Check these first**:
1. Terminal error messages
2. Expo DevTools logs (browser)
3. Network tab (Chrome DevTools)
4. Supabase dashboard logs

**Still stuck?**
- GitHub Issues: [Your repo URL]
- Email: support@trustpoint.gh
- Documentation: README.md, ARCHITECTURE.md

## Success Checklist

After completing this guide, you should have:

- [x] Expo dev environment running
- [x] App running on physical device or emulator
- [x] Successfully logged in
- [x] Viewed listings on home screen
- [x] Navigated between screens
- [x] Understood project structure

**Congratulations!** You're ready to develop TrustPoint Mobile! 🚀

## What's Next?

Continue with these guides:

1. **Development**: Keep coding! Check out existing screens
2. **Features**: Implement remaining screens (Search, Chat, etc.)
3. **Testing**: Test on real devices and slow networks
4. **Deployment**: Follow [DEPLOYMENT.md](./DEPLOYMENT.md) when ready
5. **Architecture**: Read [ARCHITECTURE.md](./ARCHITECTURE.md) for deep dive

---

**Questions?** Read the full [README.md](./README.md) for comprehensive documentation.
