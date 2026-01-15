import { AlertCircle, MessageCircle, X } from 'lucide-react';
import { useEffect } from 'react';
import { TRUSTPOINT_PAY_MESSAGES, WHATSAPP_SUPPORT_LINK } from '../config/features';
import { trackWhatsAppSupportClick, trackTrustPointPayNoticeView } from '../lib/analytics';

interface TrustPointPayStatusNoticeProps {
  variant: 'banner' | 'inline' | 'modal';
  context: 'checkout' | 'listing' | 'wallet' | 'help' | 'footer' | 'general';
  onClose?: () => void;
}

export default function TrustPointPayStatusNotice({
  variant,
  context,
  onClose,
}: TrustPointPayStatusNoticeProps) {
  useEffect(() => {
    trackTrustPointPayNoticeView();
  }, []);

  const handleWhatsAppClick = () => {
    trackWhatsAppSupportClick({ source: 'pay_notice' });
    window.open(WHATSAPP_SUPPORT_LINK, '_blank');
  };

  if (variant === 'banner') {
    return (
      <div className="bg-teal-50 border-l-4 border-teal-500 p-4 relative">
        <div className="flex items-start">
          <AlertCircle className="h-5 w-5 text-teal-500 mt-0.5 flex-shrink-0" />
          <div className="ml-3 flex-1">
            <h3 className="text-sm font-semibold text-teal-900">
              {TRUSTPOINT_PAY_MESSAGES.title}
            </h3>
            <p className="text-sm text-teal-800 mt-1">
              {TRUSTPOINT_PAY_MESSAGES.body}
            </p>
            <button
              onClick={handleWhatsAppClick}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition text-sm font-medium"
            >
              <MessageCircle className="h-4 w-4" />
              {TRUSTPOINT_PAY_MESSAGES.ctaText}
            </button>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="ml-4 text-teal-500 hover:text-teal-700 flex-shrink-0"
              aria-label="Close notice"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'modal') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg max-w-md w-full p-6 relative">
          {onClose && (
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              aria-label="Close modal"
            >
              <X className="h-6 w-6" />
            </button>
          )}

          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center flex-shrink-0">
              <AlertCircle className="h-6 w-6 text-teal-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              {TRUSTPOINT_PAY_MESSAGES.title}
            </h2>
          </div>

          <div className="space-y-4 mb-6">
            <p className="text-gray-700">
              {TRUSTPOINT_PAY_MESSAGES.body}
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <p className="text-sm text-amber-900 font-medium">
                Safety Tip:
              </p>
              <p className="text-sm text-amber-800 mt-1">
                {TRUSTPOINT_PAY_MESSAGES.safetyTip}
              </p>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-900 font-medium">
                Security Warning:
              </p>
              <p className="text-sm text-red-800 mt-1">
                {TRUSTPOINT_PAY_MESSAGES.securityWarning}
              </p>
            </div>
          </div>

          <button
            onClick={handleWhatsAppClick}
            className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition font-medium"
          >
            <MessageCircle className="h-5 w-5" />
            {TRUSTPOINT_PAY_MESSAGES.ctaText}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <AlertCircle className="h-5 w-5 text-teal-600 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-teal-900 mb-1">
            {TRUSTPOINT_PAY_MESSAGES.title}
          </h4>
          <p className="text-sm text-teal-800 mb-3">
            {TRUSTPOINT_PAY_MESSAGES.body}
          </p>
          <button
            onClick={handleWhatsAppClick}
            className="inline-flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition text-sm font-medium"
          >
            <MessageCircle className="h-4 w-4" />
            {TRUSTPOINT_PAY_MESSAGES.ctaText}
          </button>
        </div>
      </div>
    </div>
  );
}
