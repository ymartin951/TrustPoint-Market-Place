import { Shield, X } from 'lucide-react';
import { useState, useEffect } from 'react';

const BANNER_DISMISSED_KEY = 'trustpoint_trust_banner_dismissed';

export function TrustBanner() {
  const [isDismissed, setIsDismissed] = useState(true);

  useEffect(() => {
    const dismissed = localStorage.getItem(BANNER_DISMISSED_KEY);
    if (!dismissed) {
      setIsDismissed(false);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem(BANNER_DISMISSED_KEY, 'true');
    setIsDismissed(true);
  };

  if (isDismissed) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-brand-teal-50 to-brand-navy-50 border-b border-teal-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1">
            <Shield className="h-5 w-5 text-brand-teal-600 flex-shrink-0" />
            <p className="text-sm text-gray-700">
              <span className="font-semibold text-brand-navy-700">TrustPoint helps buyers and sellers trade safely in Ghana.</span>
              {' '}
              Look for verified badges and always verify items before payment.
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="flex-shrink-0 p-1 hover:bg-teal-100 rounded-full transition"
            aria-label="Dismiss banner"
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>
        </div>
      </div>
    </div>
  );
}
