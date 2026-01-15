import { X, BadgeCheck, Shield, User } from 'lucide-react';
import { Link } from 'react-router-dom';

interface VerificationBadgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  verificationType: 'none' | 'seller' | 'importer';
}

export default function VerificationBadgeModal({ isOpen, onClose, verificationType }: VerificationBadgeModalProps) {
  if (!isOpen) return null;

  const getContent = () => {
    switch (verificationType) {
      case 'importer':
        return {
          icon: <BadgeCheck className="w-12 h-12 text-yellow-500" />,
          title: 'Verified Importer',
          badge: <BadgeCheck className="w-5 h-5 text-yellow-500" />,
          description: 'This seller has been verified as an importer with reviewed identity information.',
          verified: [
            'Identity verified with government ID',
            'Business documents reviewed',
            'Import credentials confirmed',
          ],
          trustLevel: 'Highest Trust Level',
          trustColor: 'text-brand-gold-500',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
        };

      case 'seller':
        return {
          icon: <Shield className="w-12 h-12 text-brand-gold-500" />,
          title: 'Verified Seller',
          badge: <Shield className="w-5 h-5 text-brand-gold-500" />,
          description: 'This seller\'s identity has been verified using a government ID and face photo.',
          verified: [
            'Government ID verified',
            'Face photo matched to ID',
            'Contact information confirmed',
          ],
          trustLevel: 'Good Trust Level',
          trustColor: 'text-brand-gold-500',
          bgColor: 'bg-brand-teal-50',
          borderColor: 'border-brand-teal-100',
        };

      default:
        return {
          icon: <User className="w-12 h-12 text-gray-400" />,
          title: 'Unverified Seller',
          badge: null,
          description: 'This seller has not applied for verification yet.',
          verified: [
            'No identity verification completed',
            'New or casual seller',
            'Listings reviewed by admin',
          ],
          trustLevel: 'No Verification',
          trustColor: 'text-gray-600',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
        };
    }
  };

  const content = getContent();

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="flex justify-end mb-2">
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-center mb-6">
              <div className="mx-auto flex items-center justify-center mb-4">
                {content.icon}
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2 flex items-center justify-center gap-2">
                {content.title}
                {content.badge}
              </h3>
              <p className="text-gray-600">
                {content.description}
              </p>
            </div>

            <div className={`${content.bgColor} border ${content.borderColor} rounded-lg p-4 mb-4`}>
              <h4 className="font-semibold text-gray-900 mb-3">
                {verificationType === 'none' ? 'Status:' : 'What We Verified:'}
              </h4>
              <ul className="space-y-2">
                {content.verified.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <span className="text-brand-gold-500 mt-0.5">
                      {verificationType === 'none' ? '•' : '✓'}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <div className="flex items-start gap-2">
                <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-gray-900 mb-1">
                    Trust Level: <span className={content.trustColor}>{content.trustLevel}</span>
                  </p>
                  {verificationType === 'none' && (
                    <p className="text-sm text-gray-700">
                      <strong>Buyer Tip:</strong> Take extra care with unverified sellers.
                      Ask for more photos, verify location, and consider meeting in person
                      before payment.
                    </p>
                  )}
                  {verificationType === 'seller' && (
                    <p className="text-sm text-gray-700">
                      <strong>Buyer Tip:</strong> This seller's identity is verified.
                      Still ask questions, request additional photos, and verify product
                      condition before purchasing.
                    </p>
                  )}
                  {verificationType === 'importer' && (
                    <p className="text-sm text-gray-700">
                      <strong>Buyer Tip:</strong> Professional importer with verified business.
                      These sellers typically have larger inventories and established operations.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-gray-700">
                <strong>Remember:</strong> Verification confirms identity only.
                Always inspect items, communicate clearly, and follow safe buying practices.
              </p>
            </div>
          </div>

          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-3">
            <Link
              to="/trust"
              className="w-full inline-flex justify-center rounded-lg border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:w-auto sm:text-sm"
              onClick={onClose}
            >
              Learn More About Trust
            </Link>
            <button
              type="button"
              className="mt-3 w-full inline-flex justify-center rounded-lg border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:mt-0 sm:w-auto sm:text-sm"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
