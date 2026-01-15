#!/bin/bash
# TrustPoint Rebrand Script
# This script applies systematic color and text replacements across all remaining files

echo "Starting TrustPoint rebrand for remaining files..."

# Define the list of remaining files to process
COMPONENT_FILES=(
  "src/components/CategoryDrawer.tsx"
  "src/components/FeaturedImporters.tsx"
  "src/components/FilterDrawer.tsx"
  "src/components/FirstTimeBuyerModal.tsx"
  "src/components/ListingCard.tsx"
  "src/components/MessageBox.tsx"
  "src/components/NotificationBell.tsx"
  "src/components/ShareModal.tsx"
  "src/components/VerificationBadgeModal.tsx"
  "src/components/WelcomeInfoModal.tsx"
)

PAGE_FILES=(
  "src/pages/ApplyImporter.tsx"
  "src/pages/ApplySellerVerification.tsx"
  "src/pages/CreateListing.tsx"
  "src/pages/EditListing.tsx"
  "src/pages/ImporterVerification.tsx"
  "src/pages/ListingDetail.tsx"
  "src/pages/Messages.tsx"
  "src/pages/MyListings.tsx"
  "src/pages/Search.tsx"
  "src/pages/SellerProfile.tsx"
)

# Context files
CONTEXT_FILES=(
  "src/context/ToastContext.tsx"
)

# Admin page files
ADMIN_FILES=(
  "src/pages/admin/Dashboard.tsx"
  "src/pages/admin/EditListing.tsx"
  "src/pages/admin/Importers.tsx"
  "src/pages/admin/Listings.tsx"
  "src/pages/admin/Reports.tsx"
  "src/pages/admin/SellerVerifications.tsx"
  "src/pages/admin/Users.tsx"
)

# Combine all files
ALL_FILES=("${COMPONENT_FILES[@]}" "${PAGE_FILES[@]}" "${CONTEXT_FILES[@]}" "${ADMIN_FILES[@]}")

# Color mappings (order matters - do specific patterns before general ones)
declare -A COLOR_MAP=(
  ["bg-green-600"]="bg-brand-gold-500"
  ["bg-green-700"]="bg-brand-gold-600"
  ["hover:bg-green-700"]="hover:bg-brand-gold-600"
  ["text-green-600"]="text-brand-gold-500"
  ["text-green-700"]="text-brand-teal-700"
  ["hover:text-green-600"]="hover:text-brand-gold-600"
  ["hover:text-green-700"]="hover:text-brand-teal-700"
  ["border-green-600"]="border-brand-gold-500"
  ["ring-green-500"]="ring-brand-gold-500"
  ["focus:ring-green-500"]="focus:ring-brand-gold-500"
  ["bg-green-100"]="bg-brand-teal-100"
  ["bg-green-50"]="bg-brand-teal-50"
  ["text-green-400"]="text-brand-teal-400"
  ["text-green-800"]="text-brand-teal-700"
  ["border-green-200"]="border-brand-teal-100"
  ["border-green-100"]="border-brand-teal-100"
  ["border-green-400"]="border-brand-gold-500"
  ["from-green-50"]="from-brand-teal-50"
  ["to-green-100"]="to-brand-teal-100"
  ["text-green-500"]="text-brand-gold-500"
  ["bg-green-500"]="bg-brand-gold-500"
)

# Text replacements
declare -A TEXT_MAP=(
  ["TrustMarket GH"]="TrustPoint"
  ["TrustMarket"]="TrustPoint"
  ["support@trustmarketgh.com"]="support@trustpoint.gh"
  ["trustmarket_"]="trustpoint_"
)

# Process each file
for file in "${ALL_FILES[@]}"; do
  if [ -f "$file" ]; then
    echo "Processing: $file"

    # Apply color replacements
    for old_color in "${!COLOR_MAP[@]}"; do
      new_color="${COLOR_MAP[$old_color]}"
      perl -pi -e "s/$old_color/$new_color/g" "$file"
    done

    # Apply text replacements
    for old_text in "${!TEXT_MAP[@]}"; do
      new_text="${TEXT_MAP[$old_text]}"
      perl -pi -e "s/\Q$old_text\E/$new_text/g" "$file"
    done

    echo "  ✓ Updated"
  else
    echo "  ✗ Not found: $file"
  fi
done

echo ""
echo "========================================="
echo "TrustPoint rebrand complete!"
echo "========================================="
echo ""
echo "Files processed: ${#ALL_FILES[@]}"
echo ""
echo "Please review the changes and test the application."
