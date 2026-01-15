/*
  # Add Suspended Status to Listings

  1. Changes
    - Add 'suspended' status to listings status check constraint
    - This allows admins to hide listings that violate policies
    
  2. Status Values
    - pending: Waiting for admin approval
    - approved: Admin approved, visible to public
    - rejected: Admin rejected
    - active: Same as approved (legacy)
    - sold: Item has been sold
    - paused: User temporarily paused
    - suspended: Admin suspended (hidden from public)
*/

-- Drop existing constraint
ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_status_check;

-- Add new constraint with 'suspended' status
ALTER TABLE listings ADD CONSTRAINT listings_status_check 
  CHECK (status IN ('pending', 'approved', 'rejected', 'active', 'sold', 'paused', 'suspended'));
