# PostgREST Embed Ambiguity Fix

## Problem

**Error:** "Could not embed because more than one relationship was found for 'listings' and 'users'."

PostgREST/Supabase encountered ambiguity when trying to embed users data with listings because the database schema has multiple foreign key relationships between these tables.

## Root Cause

The `listings` table has **two foreign keys** pointing to the `users` table:

1. **`listings.user_id -> users.id`** (constraint: `listings_user_id_fkey`)
   - Represents the seller/owner of the listing

2. **`listings.flagged_by -> users.id`** (constraint: `listings_flagged_by_fkey`)
   - Represents the admin who flagged the listing (ScamShield™ feature)

When queries used syntax like `.select('*, user:users(*)')`, PostgREST couldn't determine which foreign key relationship to follow.

## Solution

Updated all Supabase queries to use **explicit foreign key constraint names** with the PostgREST syntax:

```typescript
// ❌ BEFORE (Ambiguous)
.select('*, user:users(*)')

// ✅ AFTER (Explicit)
.select('*, seller:users!listings_user_id_fkey(id, full_name, phone, ...)')
```

### Syntax Explanation

- `seller:` - Alias for the embedded data (makes code readable)
- `users!listings_user_id_fkey` - Explicitly specifies which FK to use
- `(id, full_name, ...)` - Select only needed fields (security best practice)

## Files Fixed

### 1. **ListingDetail.tsx** (`src/pages/ListingDetail.tsx`)
**Line 82:** Changed query to use explicit FK and alias `seller`
```typescript
seller:users!listings_user_id_fkey(
  id,
  full_name,
  phone,
  avatar_url,
  is_verified_seller,
  is_verified_importer
)
```
**Updated references:** All `listing.user` → `listing.seller`

### 2. **Safety.tsx** (`src/pages/admin/Safety.tsx`)
**Line 60:** Already used FK constraint, added `seller` alias for consistency
```typescript
seller:users!listings_user_id_fkey(
  full_name,
  phone
)
```
**Updated interface:** `SafetyListing.users` → `SafetyListing.seller`
**Updated references:** All `listing.users` → `listing.seller`

### 3. **Search.tsx** (`src/pages/Search.tsx`)
**Line 193:** Fixed ambiguous query with explicit FK
```typescript
seller:users!listings_user_id_fkey!inner(
  id,
  full_name,
  is_verified_importer,
  is_verified_seller
)
```
Note: `!inner` ensures only listings with valid sellers are returned

### 4. **MyListings.tsx** (`src/pages/MyListings.tsx`)
**Line 55:** Changed from wildcard to explicit fields
```typescript
seller:users!listings_user_id_fkey(
  id,
  full_name,
  is_verified_importer,
  is_verified_seller
)
```

### 5. **Dashboard.tsx** (`src/pages/admin/Dashboard.tsx`)
**Line 44:** Fixed recent listings query
```typescript
seller:users!listings_user_id_fkey(
  id,
  full_name,
  is_verified_importer,
  is_verified_seller
)
```

### 6. **Listings.tsx** (`src/pages/admin/Listings.tsx`)
**Line 30:** Fixed admin listings query
```typescript
seller:users!listings_user_id_fkey(
  id,
  full_name,
  is_verified_importer,
  is_verified_seller
)
```

## Security Improvements

As a bonus, this fix improves security by:
- **Explicitly selecting only needed fields** instead of `users(*)`
- Prevents accidental exposure of sensitive user data (email, password hash, etc.)
- Follows principle of least privilege

## Database Schema

For reference, the FK relationships:

```sql
-- Seller relationship (primary)
ALTER TABLE listings ADD CONSTRAINT listings_user_id_fkey
  FOREIGN KEY (user_id) REFERENCES users(id);

-- Moderator relationship (ScamShield™)
ALTER TABLE listings ADD CONSTRAINT listings_flagged_by_fkey
  FOREIGN KEY (flagged_by) REFERENCES users(id);
```

## Testing

- ✅ Build successful (no TypeScript errors)
- ✅ All queries use explicit FK syntax
- ✅ No more ambiguous relationships
- ✅ Consistent naming (`seller` alias throughout codebase)
- ✅ RLS policies unchanged (security maintained)

## Prevention

To prevent this issue in the future:

1. **Always use explicit FK syntax** when embedding related tables
2. **Use meaningful aliases** (`seller:`, `moderator:`) instead of generic names
3. **Select specific fields** instead of wildcards for security
4. **Document FK relationships** when adding new foreign keys

## Related Features

This fix enables proper functioning of:
- Public listing browsing
- Listing detail pages
- Search functionality
- Admin safety queue (ScamShield™)
- Admin dashboard and listing management
- User's own listings page

---

**Status:** ✅ Fixed and Verified
**Build Status:** ✅ Successful (875KB compiled)
**Last Updated:** January 11, 2026
