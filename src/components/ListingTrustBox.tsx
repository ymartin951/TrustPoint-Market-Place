import { Shield, AlertCircle, Flag } from 'lucide-react';
import { User } from '../types';
import { VerifiedSellerBadge } from './VerifiedSellerBadge';
import { SAFETY_REMINDERS } from '../lib/trust';

interface ListingTrustBoxProps {
  seller: User;
  onReport: () => void;
}

export function ListingTrustBox({ seller, onReport }: ListingTrustBoxProps) {
  const isVerified = seller.is_verified_seller || seller.is_verified_importer;

  return (
    <div className="bg-white rounded-lg border-2 border-brand-teal-100 p-6">
      <div className="flex items-center gap-2 mb-4">
        <Shield className="h-5 w-5 text-brand-teal-600" />
        <h3 className="text-lg font-semibold text-gray-900">Trust & Safety</h3>
      </div>

      <div className="space-y-4">
        {isVerified ? (
          <div className="flex items-start gap-3 p-3 bg-teal-50 rounded-lg">
            <Shield className="h-5 w-5 text-brand-teal-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold text-brand-teal-900">Verified Seller</span>
                <VerifiedSellerBadge user={seller} size="sm" />
              </div>
              <p className="text-xs text-teal-700">
                This seller has been verified by TrustPoint through account and activity checks.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
            <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="text-sm font-semibold text-yellow-900 block mb-1">Unverified Seller</span>
              <p className="text-xs text-yellow-700">
                This seller has not completed verification. Exercise extra caution when dealing with this seller.
              </p>
            </div>
          </div>
        )}

        <div className="border-t border-gray-200 pt-4">
          <h4 className="text-sm font-semibold text-gray-900 mb-2">Safety Reminders</h4>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-red-500 font-bold text-xs mt-0.5">!</span>
              <p className="text-xs text-gray-700">{SAFETY_REMINDERS.mobileMoney}</p>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gray-400 font-bold text-xs mt-0.5">•</span>
              <p className="text-xs text-gray-600">{SAFETY_REMINDERS.meetSafe}</p>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-gray-400 font-bold text-xs mt-0.5">•</span>
              <p className="text-xs text-gray-600">{SAFETY_REMINDERS.verifyItems}</p>
            </li>
          </ul>
        </div>

        <button
          onClick={onReport}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-gray-100 hover:bg-gray-200 rounded-lg transition text-sm font-medium text-gray-700"
        >
          <Flag className="h-4 w-4" />
          Report this listing
        </button>
      </div>
    </div>
  );
}
