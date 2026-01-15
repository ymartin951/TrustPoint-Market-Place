import { MessageCircle, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { WHATSAPP_SUPPORT_LINK } from '../config/features';
import { trackWhatsAppSupportClick } from '../lib/analytics';

const EXCLUDED_PATHS = ['/login', '/register'];
const DISMISSAL_KEY = 'whatsapp_button_dismissed';
const DISMISSAL_HOURS = 24;

export default function FloatingWhatsAppButton() {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const dismissedUntil = localStorage.getItem(DISMISSAL_KEY);
    const now = Date.now();

    if (dismissedUntil && parseInt(dismissedUntil) > now) {
      setIsDismissed(true);
      return;
    }

    const isExcludedPath = EXCLUDED_PATHS.some(path =>
      location.pathname.startsWith(path)
    );

    if (!isExcludedPath) {
      setTimeout(() => setIsVisible(true), 1000);
    } else {
      setIsVisible(false);
    }
  }, [location.pathname]);

  const handleDismiss = () => {
    const dismissUntil = Date.now() + DISMISSAL_HOURS * 60 * 60 * 1000;
    localStorage.setItem(DISMISSAL_KEY, dismissUntil.toString());
    setIsDismissed(true);
    setIsVisible(false);
  };

  const handleClick = () => {
    trackWhatsAppSupportClick({ source: 'floating_button' });
    window.open(WHATSAPP_SUPPORT_LINK, '_blank');
  };

  if (!isVisible || isDismissed) {
    return null;
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      <div className="bg-white rounded-lg shadow-lg p-3 max-w-xs relative animate-fade-in">
        <button
          onClick={handleDismiss}
          className="absolute top-1 right-1 text-gray-400 hover:text-gray-600 p-1"
          aria-label="Dismiss"
        >
          <X className="h-3 w-3" />
        </button>
        <p className="text-sm text-gray-700 pr-4">
          Need help? Chat with us on WhatsApp!
        </p>
      </div>

      <button
        onClick={handleClick}
        className="bg-green-500 hover:bg-green-600 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center group"
        aria-label="WhatsApp Support"
      >
        <MessageCircle className="h-6 w-6" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 group-hover:ml-2 whitespace-nowrap text-sm font-medium">
          WhatsApp Support
        </span>
      </button>
    </div>
  );
}
