import { useState, useEffect } from 'react';
import { X, Shield, MessageCircle, BadgeCheck, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const STORAGE_KEY = 'trustpoint_first_time_buyer_modal_seen';

export default function FirstTimeBuyerModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const hasSeenModal = localStorage.getItem(STORAGE_KEY);
    if (!hasSeenModal) {
      const timer = setTimeout(() => {
        setIsOpen(true);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleClose = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={handleClose}></div>

      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-2xl flex flex-col" style={{ maxHeight: '85vh' }}>
        {/* Header - Sticky */}
        <div className="sticky top-0 bg-white rounded-t-lg px-4 sm:px-6 pt-5 pb-4 border-b border-gray-200 z-10">
          <div className="flex justify-end mb-2">
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-500 transition p-1"
              aria-label="Close modal"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center mb-3">
              <Shield className="w-12 h-12 sm:w-16 sm:h-16 text-blue-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
              Welcome to TrustPoint GH
            </h2>
            <p className="text-gray-600 text-sm sm:text-base max-w-xl mx-auto">
              A trusted marketplace where anyone can buy and sell — with verified sellers, direct WhatsApp contact, and clear seller information.
            </p>
          </div>
        </div>

        {/* Body - Scrollable */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4">
          <div className="space-y-4">
            {/* Verification Levels */}
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                <Shield className="w-5 h-5 text-blue-600" />
                Seller Verification Badges
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-3 bg-white rounded p-2">
                  <BadgeCheck className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-gray-900">Verified Importer:</span>
                    <span className="text-gray-700"> This seller has been verified as an importer with reviewed identity information</span>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white rounded p-2">
                  <Shield className="w-5 h-5 text-brand-gold-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-gray-900">Verified Seller:</span>
                    <span className="text-gray-700"> This seller's identity has been verified using a government ID and face photo</span>
                  </div>
                </div>
                <div className="flex items-start gap-3 bg-white rounded p-2">
                  <User className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-medium text-gray-900">Unverified Seller:</span>
                    <span className="text-gray-700"> This seller has not applied for verification yet</span>
                  </div>
                </div>
              </div>
            </div>

            {/* WhatsApp Communication */}
            <div className="bg-gradient-to-r from-brand-teal-50 to-brand-teal-100 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-brand-gold-500" />
                Direct WhatsApp Contact
              </h3>
              <p className="text-sm text-gray-700">
                Buyers communicate directly with sellers. We connect you via WhatsApp for instant chat,
                photo sharing, and no platform fees. All transactions happen between you
                and the seller directly.
              </p>
            </div>

            {/* Safety Tips */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2">
                Smart Buying Tips
              </h3>
              <ul className="text-sm text-gray-700 space-y-1.5">
                <li className="flex gap-2">
                  <span className="text-brand-gold-500 font-bold">✓</span>
                  <span>Always check seller verification status</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-brand-gold-500 font-bold">✓</span>
                  <span>Ask for additional photos and videos</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-brand-gold-500 font-bold">✓</span>
                  <span>Ask questions about the item's condition and details</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-brand-gold-500 font-bold">✓</span>
                  <span>Inspect items in person when possible</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-brand-gold-500 font-bold">✓</span>
                  <span>Never send full payment before seeing the item</span>
                </li>
              </ul>
            </div>

            {/* Optional verification info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-gray-700 mb-2">
                <strong>TrustPoint GH is open to everyone.</strong> Seller verification is optional and helps buyers know who they are dealing with.
              </p>
              <p className="text-xs text-gray-600">
                <strong>Note:</strong> TrustPoint GH is a listing platform.
                We verify seller identities but don't guarantee products or handle payments.
                All transactions are directly between buyers and sellers.
              </p>
            </div>
          </div>
        </div>

        {/* Footer - Sticky */}
        <div className="sticky bottom-0 bg-gray-50 rounded-b-lg px-4 sm:px-6 py-4 border-t border-gray-200 flex flex-col sm:flex-row-reverse gap-3">
          <button
            type="button"
            className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-6 py-3 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition sm:w-auto"
            onClick={handleClose}
          >
            Got It, Start Shopping
          </button>
          <Link
            to="/trust"
            className="w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-6 py-3 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition sm:w-auto"
            onClick={handleClose}
          >
            Learn More About Trust
          </Link>
        </div>
      </div>
    </div>
  );
}
