import { Clock } from 'lucide-react';
import { getActivityStatus, getActivityColor } from '../lib/trust';

interface ActivityIndicatorProps {
  lastActiveAt?: string;
  size?: 'sm' | 'md';
  showIcon?: boolean;
  className?: string;
}

export function ActivityIndicator({ lastActiveAt, size = 'md', showIcon = true, className = '' }: ActivityIndicatorProps) {
  const activityStatus = getActivityStatus(lastActiveAt);
  const colorClass = getActivityColor(lastActiveAt);

  const iconSize = size === 'sm' ? 'h-3 w-3' : 'h-4 w-4';
  const textSize = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <div className={`inline-flex items-center gap-1 ${className}`}>
      {showIcon && <Clock className={`${iconSize} ${colorClass}`} />}
      <span className={`${textSize} ${colorClass}`}>
        {activityStatus}
      </span>
    </div>
  );
}
