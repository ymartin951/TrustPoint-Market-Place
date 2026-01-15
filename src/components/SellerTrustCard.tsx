import { Shield, Calendar, Package, Clock } from 'lucide-react';
import { User } from '../types';
import { VerifiedSellerBadge } from './VerifiedSellerBadge';
import { ActivityIndicator } from './ActivityIndicator';
import { formatMemberSince } from '../lib/trust';

interface SellerTrustCardProps {
  user: User;
  activeListingsCount: number;
}

export function SellerTrustCard({ user, activeListingsCount }: SellerTrustCardProps) {
  const memberSince = formatMemberSince(user.created_at);
  const isVerified = user.is_verified_seller || user.is_verified_importer;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Shield className="h-5 w-5 text-brand-teal-600" />
        <h3 className="text-lg font-semibold text-gray-900">Seller Trust Info</h3>
      </div>

      <div className="space-y-4">
        {isVerified && (
          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <span className="text-sm text-gray-600">Verification Status</span>
            <VerifiedSellerBadge user={user} size="sm" showLabel={true} />
          </div>
        )}

        <div className="flex items-center justify-between py-2 border-b border-gray-100">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="h-4 w-4" />
            <span>Member Since</span>
          </div>
          <span className="text-sm font-medium text-gray-900">{memberSince}</span>
        </div>

        <div className="flex items-center justify-between py-2 border-b border-gray-100">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Package className="h-4 w-4" />
            <span>Active Listings</span>
          </div>
          <span className="text-sm font-medium text-gray-900">{activeListingsCount}</span>
        </div>

        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Clock className="h-4 w-4" />
            <span>Activity</span>
          </div>
          <ActivityIndicator lastActiveAt={user.last_active_at} size="sm" showIcon={false} />
        </div>
      </div>

      {!isVerified && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600">
            This seller is not yet verified. Exercise caution and verify items before payment.
          </p>
        </div>
      )}
    </div>
  );
}
