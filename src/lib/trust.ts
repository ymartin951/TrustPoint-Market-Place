import { User } from '../types';
import { supabase } from './supabase';

export interface VerificationMetrics {
  hasPhone: boolean;
  accountAgeDays: number;
  meetsAgeRequirement: boolean;
  activeListingsCount: number;
  meetsListingsRequirement: boolean;
  unresolvedReportsCount: number;
  meetsReportsRequirement: boolean;
  isMvpVerified: boolean;
  isManuallyVerified: boolean;
  isVerifiedImporter: boolean;
  isVerifiedAny: boolean;
}

export interface TrustScore {
  isVerified: boolean;
  verificationReason: string;
  trustLevel: 'high' | 'medium' | 'low';
  activityStatus: string;
  memberSince: string;
  daysSinceJoined: number;
}

export function getActivityStatus(lastActiveAt?: string): string {
  if (!lastActiveAt) return 'Activity status unknown';

  const now = new Date();
  const lastActive = new Date(lastActiveAt);
  const hoursSince = Math.floor((now.getTime() - lastActive.getTime()) / (1000 * 60 * 60));
  const daysSince = Math.floor(hoursSince / 24);

  if (hoursSince < 24) return 'Active today';
  if (daysSince < 3) return 'Active recently';
  if (daysSince < 7) return `Active ${daysSince} days ago`;
  if (daysSince < 30) return `Active ${daysSince} days ago`;
  return 'Last active over a month ago';
}

export function getActivityColor(lastActiveAt?: string): string {
  if (!lastActiveAt) return 'text-gray-500';

  const now = new Date();
  const lastActive = new Date(lastActiveAt);
  const hoursSince = Math.floor((now.getTime() - lastActive.getTime()) / (1000 * 60 * 60));
  const daysSince = Math.floor(hoursSince / 24);

  if (hoursSince < 24) return 'text-green-600';
  if (daysSince < 3) return 'text-teal-600';
  if (daysSince < 7) return 'text-blue-600';
  return 'text-gray-500';
}

export function getDaysSinceJoined(createdAt: string): number {
  const created = new Date(createdAt);
  const now = new Date();
  return Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatMemberSince(createdAt: string): string {
  const date = new Date(createdAt);
  return date.toLocaleDateString('en-GH', { year: 'numeric', month: 'long' });
}

export function isVerifiedSeller(user: User): boolean {
  return user.is_verified_seller === true || user.is_verified_importer === true;
}

export function getVerificationBadgeText(user: User): string {
  if (user.is_verified_importer) return 'Verified Importer';
  if (user.is_verified_seller) return 'Verified Seller';
  return '';
}

export async function getVerificationMetrics(userId: string): Promise<VerificationMetrics | null> {
  try {
    const { data, error } = await supabase
      .from('seller_verification_status')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching verification metrics:', error);
      return null;
    }

    if (!data) return null;

    return {
      hasPhone: data.has_phone,
      accountAgeDays: data.account_age_days,
      meetsAgeRequirement: data.meets_age_requirement,
      activeListingsCount: data.active_listings_count,
      meetsListingsRequirement: data.meets_listings_requirement,
      unresolvedReportsCount: data.unresolved_reports_count,
      meetsReportsRequirement: data.meets_reports_requirement,
      isMvpVerified: data.is_mvp_verified,
      isManuallyVerified: data.is_manually_verified,
      isVerifiedImporter: data.is_verified_importer,
      isVerifiedAny: data.is_verified_any,
    };
  } catch (error) {
    console.error('Exception fetching verification metrics:', error);
    return null;
  }
}

export function getTrustScore(user: User, activeListingsCount: number = 0): TrustScore {
  const daysSinceJoined = getDaysSinceJoined(user.created_at);
  const isVerified = isVerifiedSeller(user);

  let trustLevel: 'high' | 'medium' | 'low' = 'low';
  let verificationReason = '';

  if (user.is_verified_importer) {
    trustLevel = 'high';
    verificationReason = 'Verified Importer by TrustPoint';
  } else if (user.is_verified_seller) {
    trustLevel = 'high';
    verificationReason = 'Verified Seller by TrustPoint';
  } else if (isVerified) {
    trustLevel = 'high';
    verificationReason = 'Verified by TrustPoint';
  } else if (daysSinceJoined >= 7 && activeListingsCount >= 1) {
    trustLevel = 'medium';
    verificationReason = 'Active member';
  } else if (daysSinceJoined >= 1) {
    trustLevel = 'medium';
    verificationReason = 'New member';
  }

  return {
    isVerified,
    verificationReason,
    trustLevel,
    activityStatus: getActivityStatus(user.last_active_at),
    memberSince: formatMemberSince(user.created_at),
    daysSinceJoined,
  };
}

export async function updateLastActive(userId: string): Promise<void> {
  try {
    await supabase
      .from('users')
      .update({ last_active_at: new Date().toISOString() })
      .eq('id', userId);
  } catch (error) {
    console.error('Failed to update last active:', error);
  }
}

export async function trackActivity(userId: string, action: 'login' | 'listing' | 'message' | 'profile'): Promise<void> {
  await updateLastActive(userId);
}

export const SAFETY_REMINDERS = {
  mobileMoney: 'TrustPoint will NEVER ask for your Mobile Money PIN or OTP.',
  meetSafe: 'For in-person transactions, meet in a safe, public location.',
  verifyItems: 'Always verify items before making payment.',
  reportSuspicious: 'Report suspicious listings or sellers immediately.',
} as const;

export function getVerificationRequirements(): string[] {
  return [
    'Add a phone number to your account',
    'Account must be at least 7 days old',
    'Have at least 1 active approved listing',
    'No unresolved reports against your listings',
  ];
}

export function getVerificationTooltip(hasPhone: boolean, accountAgeDays: number, activeListings: number, unresolvedReports: number): string {
  const requirements = [];

  if (!hasPhone) requirements.push('add phone number');
  if (accountAgeDays < 7) requirements.push(`wait ${7 - accountAgeDays} more days`);
  if (activeListings < 1) requirements.push('create at least 1 listing');
  if (unresolvedReports > 0) requirements.push('resolve pending reports');

  if (requirements.length === 0) {
    return 'This seller has been verified by TrustPoint based on activity and account checks.';
  }

  return `To get verified: ${requirements.join(', ')}.`;
}
