# TrustPoint Mobile - Architecture Document

## Overview

TrustPoint Mobile is a React Native application built with Expo that provides a native mobile experience for the TrustPoint marketplace platform. The app reuses the existing Supabase backend infrastructure while delivering optimized mobile-first UX.

## Technology Stack

### Core Framework
- **React Native** (0.73.2): Cross-platform mobile framework
- **Expo** (~50.0.0): Development and build toolchain
- **TypeScript** (5.1.3): Type safety and developer experience

### Navigation
- **React Navigation** (6.x): Navigation library
  - Native Stack Navigator: For screen transitions
  - Bottom Tab Navigator: Primary app navigation
  - Drawer Navigator: Admin section navigation

### State Management
- **TanStack Query** (5.x): Server state management
  - Automatic caching and refetching
  - Optimistic updates
  - Background synchronization

### Backend & Services
- **Supabase** (2.57.4): Backend-as-a-Service
  - PostgreSQL database
  - Real-time subscriptions
  - Authentication
  - Storage for images

### Device Features
- **Expo Secure Store**: Encrypted storage for auth tokens
- **Expo Notifications**: Push notifications
- **Expo Image Picker**: Camera and photo library access
- **Expo Document Picker**: File selection

## Project Structure

```
mobile/
├── App.tsx                          # App entry point
├── app.json                         # Expo configuration
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript configuration
│
├── assets/                          # Static assets
│   ├── icon.png                    # App icon
│   ├── splash.png                  # Splash screen
│   └── adaptive-icon.png           # Android adaptive icon
│
└── src/
    ├── components/                  # Reusable UI components
    │   ├── Button.tsx
    │   ├── Input.tsx
    │   ├── Card.tsx
    │   └── ...
    │
    ├── navigation/                  # Navigation configuration
    │   ├── RootNavigator.tsx       # Main router (Auth/Main/Admin)
    │   ├── AuthNavigator.tsx       # Login/Register flow
    │   ├── MainNavigator.tsx       # Bottom tabs + stacks
    │   └── AdminNavigator.tsx      # Admin drawer menu
    │
    ├── screens/                     # Screen components
    │   ├── SplashScreen.tsx        # Loading screen
    │   ├── auth/                   # Authentication screens
    │   │   ├── LoginScreen.tsx
    │   │   └── RegisterScreen.tsx
    │   ├── main/                   # Main app screens
    │   │   ├── HomeScreen.tsx
    │   │   ├── SearchScreen.tsx
    │   │   ├── MessagesScreen.tsx
    │   │   ├── ChatScreen.tsx
    │   │   ├── ProfileScreen.tsx
    │   │   ├── ListingDetailScreen.tsx
    │   │   ├── CreateListingScreen.tsx
    │   │   └── ...
    │   └── admin/                  # Admin screens
    │       ├── AdminDashboardScreen.tsx
    │       ├── AdminReportsScreen.tsx
    │       └── ...
    │
    ├── services/                    # Business logic & API
    │   ├── supabase.ts             # Supabase client
    │   ├── auth.tsx                # Auth context provider
    │   ├── notifications.tsx       # Push notifications
    │   └── api.ts                  # API functions
    │
    ├── hooks/                       # Custom React hooks
    │   ├── useMessages.ts
    │   ├── useListings.ts
    │   └── useRealtime.ts
    │
    ├── types/                       # TypeScript types
    │   └── index.ts                # Shared type definitions
    │
    ├── theme/                       # Design system
    │   ├── colors.ts               # Brand colors
    │   └── index.ts                # Theme configuration
    │
    └── utils/                       # Helper functions
        ├── formatters.ts
        ├── validators.ts
        └── constants.ts
```

## Architecture Layers

### 1. Presentation Layer (UI)

**Responsibility**: Render UI and handle user interactions

**Components**:
- Screen components (`screens/`)
- Reusable UI components (`components/`)
- Navigation configuration (`navigation/`)

**Pattern**: Container/Presentational pattern
- Screens are containers (connect to state/services)
- Components are presentational (pure UI)

### 2. State Management Layer

**Responsibility**: Manage application and server state

**Tools**:
- **TanStack Query**: Server state (listings, messages, users)
  - Queries: Fetch and cache data
  - Mutations: Create/update/delete operations
  - Automatic refetching and cache invalidation

- **React Context**: App-level state
  - `AuthContext`: User authentication state
  - `NotificationContext`: Push notification state

**Data Flow**:
```
Screen → useQuery/useMutation → API Service → Supabase → Cache → UI Update
```

### 3. Service Layer (Business Logic)

**Responsibility**: Abstract backend operations

**Services**:

**`auth.tsx`**: Authentication
```typescript
- signIn(email, password)
- signUp(email, password, fullName, phone)
- signOut()
- Provides user context to all components
```

**`api.ts`**: Data operations
```typescript
- listingsApi.getAll(filters)
- listingsApi.getById(id)
- listingsApi.create(listing, images)
- messagesApi.getConversations(userId)
- messagesApi.send(message)
- reportsApi.create(report)
- etc.
```

**`notifications.tsx`**: Push notifications
```typescript
- Register device for push
- Handle notification tap
- Store push token
```

### 4. Data Layer (Backend)

**Responsibility**: Persist and sync data

**Backend**: Supabase (shared with web app)

**Database Tables** (existing):
- `users`: User profiles
- `listings`: Product listings
- `listing_images`: Listing photos
- `messages`: Chat messages
- `listing_reports`: User reports
- `support_tickets`: Help requests
- `notifications`: In-app notifications

**Real-time Features**:
- New messages subscription
- Typing indicators
- Online presence
- Read receipts

**Storage**:
- `listing-images`: Product photos
- `importer-documents`: Verification docs (admin)

## Authentication Flow

```
┌─────────────┐
│ App Launch  │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│ Check Session   │ ← Expo Secure Store
└────┬────────────┘
     │
     ├─ Session Valid ─────────┐
     │                         │
     │                         ▼
     │              ┌──────────────────┐
     │              │ Fetch User       │
     │              │ Profile          │
     │              └────┬─────────────┘
     │                   │
     ├─ Session Invalid ─┤
     │                   │
     ▼                   ▼
┌──────────┐    ┌──────────────┐
│ Auth     │    │ Main/Admin   │
│ Screens  │    │ App          │
└──────────┘    └──────────────┘
```

## Navigation Architecture

```
RootNavigator
│
├─ AuthNavigator (Stack)
│  ├─ LoginScreen
│  └─ RegisterScreen
│
├─ MainNavigator (Stack + Tabs)
│  ├─ HomeTabs (Bottom Tabs)
│  │  ├─ HomeTab → HomeScreen
│  │  ├─ SearchTab → SearchScreen
│  │  ├─ MessagesTab → MessagesScreen
│  │  └─ ProfileTab → ProfileScreen
│  │
│  └─ Modals (Stack)
│     ├─ ListingDetail
│     ├─ Chat
│     ├─ CreateListing
│     ├─ MyListings
│     └─ ...
│
└─ AdminNavigator (Drawer)
   ├─ Dashboard
   ├─ Reports
   ├─ Support Tickets
   ├─ Listings
   ├─ Users
   └─ Analytics
```

## Data Flow Patterns

### Query Pattern (Read Operations)

```typescript
// In Screen Component
import { useQuery } from '@tanstack/react-query';
import { listingsApi } from '../services/api';

function HomeScreen() {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['listings'],
    queryFn: () => listingsApi.getAll(),
  });

  // Automatic:
  // - Caching (5 min default)
  // - Background refetch
  // - Pull-to-refresh
}
```

### Mutation Pattern (Write Operations)

```typescript
// In Screen Component
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { messagesApi } from '../services/api';

function ChatScreen() {
  const queryClient = useQueryClient();

  const sendMessage = useMutation({
    mutationFn: (message) => messagesApi.send(message),
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries(['messages']);
    },
  });

  const handleSend = () => {
    sendMessage.mutate({ text: 'Hello!' });
  };
}
```

### Real-time Subscription Pattern

```typescript
// In Chat Screen
useEffect(() => {
  const subscription = messagesApi.subscribeToMessages(
    listingId,
    (newMessage) => {
      // Update local state
      setMessages(prev => [...prev, newMessage]);
    }
  );

  return () => subscription.unsubscribe();
}, [listingId]);
```

## Security Architecture

### Authentication
- JWT tokens stored in Expo Secure Store (encrypted keychain)
- Auto-refresh on API calls
- Logout clears all secure storage

### API Security
- All requests authenticated with JWT
- Supabase RLS (Row Level Security) enforces permissions
- User can only access their own data

### Data Protection
- HTTPS for all network calls
- No sensitive data in AsyncStorage
- Push tokens stored securely

## Performance Optimizations

### Caching Strategy
- **TanStack Query** caches API responses
- **Stale-while-revalidate**: Show cached data, fetch in background
- **Manual invalidation**: Refetch after mutations

### Image Optimization
- Lazy loading in FlatLists
- Image caching with React Native
- Compress before upload

### Network Optimization
- Batch API requests when possible
- Debounce search inputs
- Pagination for large lists

### UI Performance
- FlatList for long lists (virtualized)
- Memo for expensive components
- Avoid inline functions in renders

## Offline Support

### Cached Data
- Listings cached for 5 minutes
- Messages cached until invalidated
- User profile cached for session

### Queued Operations
- Failed mutations queued
- Retry on reconnection
- Show pending state

## Push Notifications

### Flow
```
Backend Event → Supabase Edge Function → FCM/APNS → Device → App
```

### Notification Types
- **New Message**: Deep link to chat
- **Listing Status**: Navigate to My Listings
- **Admin Action**: Navigate to relevant screen
- **Support Response**: Navigate to ticket

### Handling
```typescript
Notifications.addNotificationResponseReceivedListener(response => {
  const { type, id } = response.notification.request.content.data;

  // Deep link to relevant screen
  if (type === 'message') {
    navigation.navigate('Chat', { listingId: id });
  }
});
```

## Testing Strategy

### Unit Tests
- Pure utility functions
- API service functions
- Custom hooks

### Integration Tests
- Navigation flows
- Authentication flow
- API integration

### E2E Tests
- Critical user paths
- Cross-platform testing
- Device-specific features

### Manual Testing
- Physical devices (Android + iOS)
- Various screen sizes
- Slow network conditions
- Offline scenarios

## Deployment Architecture

### Development
```
Local Code → Expo Go → Test on Device
```

### Production
```
Code → EAS Build → APK/IPA → App Stores → User Devices
```

### CI/CD (Recommended)
```
GitHub → GitHub Actions → EAS Build → Auto-deploy
```

## Monitoring & Analytics

### Crash Reporting
- Sentry for error tracking
- Automatic crash reporting
- User feedback collection

### Analytics
- Track screen views
- Monitor feature usage
- Measure performance metrics

### Performance Monitoring
- Firebase Performance
- API response times
- App startup time

## Future Enhancements

### Phase 2
- [ ] Biometric authentication
- [ ] Dark mode
- [ ] Offline-first architecture
- [ ] Advanced search filters
- [ ] Save favorite listings

### Phase 3
- [ ] In-app payments
- [ ] Video support for listings
- [ ] Live chat with video
- [ ] AI-powered recommendations

## Best Practices

### Code Style
- TypeScript strict mode
- ESLint + Prettier
- Functional components + hooks
- Named exports

### Git Workflow
- Feature branches
- Pull request reviews
- Semantic versioning

### Documentation
- JSDoc comments for complex functions
- README for each major feature
- Architecture diagrams

---

For questions or contributions, contact the development team.
