import { useState, useEffect } from 'react';
import { X, Users, MessageCircle, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';

interface WelcomeInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WelcomeInfoModal({ isOpen, onClose }: WelcomeInfoModalProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
          aria-label="Close modal"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="p-6 sm:p-8">
          <div className="text-center mb-6">
            <div className="bg-brand-teal-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="h-8 w-8 text-brand-gold-500" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-3">
              Welcome to TrustPoint GH
            </h2>
            <p className="text-gray-600 text-lg">
              TrustPoint GH is a marketplace for everyone — buy and sell easily,
              with direct WhatsApp contact and optional verification for added trust.
            </p>
          </div>

          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="bg-brand-teal-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                <Users className="h-6 w-6 text-brand-gold-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Open to All Sellers</h3>
                <p className="text-gray-600 text-sm">
                  Anyone can list and sell products easily — no barriers, no hidden rules.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="bg-brand-teal-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                <MessageCircle className="h-6 w-6 text-brand-gold-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Direct WhatsApp Communication</h3>
                <p className="text-gray-600 text-sm">
                  Buyers contact sellers directly. No middlemen. No delays.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
              <div className="bg-brand-teal-100 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="h-6 w-6 text-brand-gold-500" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-1">Optional Verification for Extra Trust</h3>
                <p className="text-gray-600 text-sm">
                  Sellers who want more visibility and buyer confidence can apply for verification.
                </p>
              </div>
            </div>
          </div>

          {isExpanded && (
            <div className="mb-6 p-4 bg-brand-teal-50 rounded-lg border border-brand-teal-100">
              <h3 className="font-semibold text-gray-900 mb-3">Why Seller Verification?</h3>
              <p className="text-gray-700 mb-4">
                Verification is completely optional and not required to sell on TrustPoint GH.
                However, verified sellers stand out and build extra trust with buyers.
              </p>

              <div className="space-y-2 mb-4">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-gold-500 mt-2"></div>
                  <p className="text-gray-700 text-sm">
                    <strong>Identity Reviewed:</strong> Your business or personal identity is verified by our team
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-gold-500 mt-2"></div>
                  <p className="text-gray-700 text-sm">
                    <strong>Clear Seller Information:</strong> Buyers can see your verified badge and trust your legitimacy
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-gold-500 mt-2"></div>
                  <p className="text-gray-700 text-sm">
                    <strong>Greater Buyer Confidence:</strong> Stand out from the crowd and attract more serious buyers
                  </p>
                </div>
              </div>

              <p className="text-gray-600 text-sm">
                Whether you're a large-scale importer, a small business owner, or someone selling a few items,
                TrustPoint GH welcomes you. Verification is simply a tool to help you build trust — it's never a requirement.
              </p>

              <div className="mt-4 pt-4 border-t border-brand-teal-100">
                <Link
                  to="/apply-importer"
                  className="inline-block bg-brand-gold-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-brand-gold-600 transition text-sm"
                  onClick={onClose}
                >
                  Apply for Verification
                </Link>
                <p className="text-brand-teal-700 text-xs mt-2">
                  Optional — not required to sell
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-brand-gold-500 text-white rounded-lg font-semibold hover:bg-brand-gold-600 transition"
            >
              {isExpanded ? (
                <>
                  Show Less
                  <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Read More
                  <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition"
            >
              Close
            </button>
          </div>

          <p className="text-center text-gray-500 text-sm mt-4">
            You can always learn more on our{' '}
            <Link to="/about" className="text-brand-gold-500 hover:text-brand-teal-700 font-medium" onClick={onClose}>
              About page
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
