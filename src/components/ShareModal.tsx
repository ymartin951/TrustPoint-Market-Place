import { X, MessageCircle, Link as LinkIcon, Check } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../context/ToastContext';

interface ShareModalProps {
  listingTitle: string;
  listingPrice: string;
  listingUrl: string;
  onClose: () => void;
}

export function ShareModal({ listingTitle, listingPrice, listingUrl, onClose }: ShareModalProps) {
  const { showToast } = useToast();
  const [isCopying, setIsCopying] = useState(false);

  const handleWhatsAppShare = () => {
    const message = `Check out this item on TrustPoint GH:\n\n${listingTitle}\n${listingPrice}\n\n${listingUrl}`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    onClose();
  };

  const handleCopyLink = async () => {
    if (isCopying) return;

    setIsCopying(true);
    try {
      await navigator.clipboard.writeText(listingUrl);
      showToast('Link copied to clipboard', 'success');

      setTimeout(() => {
        onClose();
      }, 800);
    } catch (error) {
      showToast('Failed to copy link', 'error');
    } finally {
      setTimeout(() => {
        setIsCopying(false);
      }, 1000);
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center md:justify-center bg-black bg-opacity-50"
      onClick={handleBackdropClick}
    >
      <div className="w-full bg-white rounded-t-2xl md:rounded-2xl md:max-w-md md:w-full animate-slide-up md:animate-fade-in">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">Share Listing</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              aria-label="Close"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleWhatsAppShare}
              className="w-full flex items-center gap-4 p-4 rounded-lg border-2 border-gray-200 hover:border-brand-gold-500 hover:bg-brand-teal-50 transition-all group"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-brand-teal-100 group-hover:bg-brand-teal-200 transition-colors">
                <MessageCircle className="h-6 w-6 text-brand-gold-500" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-semibold text-gray-900">Share on WhatsApp</p>
                <p className="text-sm text-gray-500">Send to contacts or groups</p>
              </div>
            </button>

            <button
              onClick={handleCopyLink}
              disabled={isCopying}
              className="w-full flex items-center gap-4 p-4 rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 group-hover:bg-blue-200 transition-colors">
                {isCopying ? (
                  <Check className="h-6 w-6 text-blue-600" />
                ) : (
                  <LinkIcon className="h-6 w-6 text-blue-600" />
                )}
              </div>
              <div className="flex-1 text-left">
                <p className="font-semibold text-gray-900">
                  {isCopying ? 'Copied!' : 'Copy Link'}
                </p>
                <p className="text-sm text-gray-500">
                  {isCopying ? 'Link copied to clipboard' : 'Copy URL to clipboard'}
                </p>
              </div>
            </button>
          </div>
        </div>

        <div className="md:hidden h-6"></div>
      </div>
    </div>
  );
}
