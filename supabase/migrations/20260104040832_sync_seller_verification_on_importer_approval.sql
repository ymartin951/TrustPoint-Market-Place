/*
  # Sync Seller Verification When Importer Gets Approved

  1. Overview
    - When an importer application is approved, automatically mark the user as a verified seller
    - This ensures data consistency since importer verification includes identity verification
    - Provides a seamless verification hierarchy

  2. Changes
    - Create trigger function to sync seller verification status
    - Apply trigger to importer_applications table
    - Automatically sets seller verification fields when importer is approved

  3. Business Logic
    - When importer_status becomes 'approved':
      * Set is_verified_importer = true
      * Set is_verified_seller = true
      * Set seller_verification_status = 'approved'
      * Set seller_verified_at = current timestamp

  4. Notes
    - This is a one-way sync (importer approval → seller approval)
    - Seller verification does NOT affect importer status
    - Maintains verification hierarchy (importer > seller)
*/

CREATE OR REPLACE FUNCTION sync_seller_verification_on_importer_approval()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.importer_status = 'approved' AND OLD.importer_status != 'approved' THEN
    UPDATE users
    SET
      is_verified_seller = true,
      seller_verification_status = 'approved',
      seller_verified_at = NOW()
    WHERE id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trigger_sync_seller_verification ON users;

CREATE TRIGGER trigger_sync_seller_verification
  AFTER UPDATE ON users
  FOR EACH ROW
  WHEN (NEW.importer_status = 'approved' AND OLD.importer_status IS DISTINCT FROM 'approved')
  EXECUTE FUNCTION sync_seller_verification_on_importer_approval();
