import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import TrustPointPayStatusNotice from './TrustPointPayStatusNotice';

const STORAGE_KEY = 'tp_pay_notice_dismissed_until';
const DISMISSAL_DAYS = 7;

const PAYMENT_RELATED_PATHS = [
  '/pay',
  '/wallet',
  '/checkout',
  '/trustpoint-pay',
];

export default function GlobalPaymentNotice() {
  const [isVisible, setIsVisible] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const dismissedUntil = localStorage.getItem(STORAGE_KEY);
    const now = Date.now();

    if (dismissedUntil && parseInt(dismissedUntil) > now) {
      setIsVisible(false);
      return;
    }

    const isPaymentPage = PAYMENT_RELATED_PATHS.some(path =>
      location.pathname.includes(path)
    );

    if (isPaymentPage) {
      setIsVisible(true);
    }
  }, [location.pathname]);

  const handleClose = () => {
    const dismissUntil = Date.now() + DISMISSAL_DAYS * 24 * 60 * 60 * 1000;
    localStorage.setItem(STORAGE_KEY, dismissUntil.toString());
    setIsVisible(false);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div className="sticky top-0 z-40">
      <TrustPointPayStatusNotice
        variant="banner"
        context="general"
        onClose={handleClose}
      />
    </div>
  );
}
