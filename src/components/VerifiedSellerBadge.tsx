import { BadgeCheck, Shield } from 'lucide-react';
import { User } from '../types';
import { Tooltip } from './Tooltip';

interface VerifiedSellerBadgeProps {
  user: User;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export function VerifiedSellerBadge({ user, size = 'md', showLabel = false, className = '' }: VerifiedSellerBadgeProps) {
  const isVerifiedImporter = user.is_verified_importer;
  const isVerifiedSeller = user.is_verified_seller;

  if (!isVerifiedImporter && !isVerifiedSeller) {
    return null;
  }

  const iconSize = {
    sm: 'h-3.5 w-3.5',
    md: 'h-4 w-4',
    lg: 'h-5 w-5',
  }[size];

  const textSize = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  }[size];

  const icon = isVerifiedImporter ? (
    <BadgeCheck className={`${iconSize} text-yellow-600`} />
  ) : (
    <Shield className={`${iconSize} text-brand-teal-600`} />
  );

  const label = isVerifiedImporter ? 'Verified Importer' : 'Verified Seller';
  const tooltipText = isVerifiedImporter
    ? 'This seller has been verified by TrustPoint as an importer with reviewed identity information.'
    : 'This seller has been verified by TrustPoint based on activity and account checks.';

  if (showLabel) {
    return (
      <Tooltip content={tooltipText} position="top">
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 bg-teal-50 rounded-full ${className}`}>
          {icon}
          <span className={`${textSize} font-medium text-brand-teal-700`}>
            {label}
          </span>
        </div>
      </Tooltip>
    );
  }

  return (
    <Tooltip content={tooltipText} position="top">
      <div className={`inline-flex items-center ${className}`}>
        {icon}
      </div>
    </Tooltip>
  );
}
