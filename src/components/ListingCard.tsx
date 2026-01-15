import { Link } from 'react-router-dom';
import { MapPin, Clock, Heart, BadgeCheck, Share2, Package, Shield, User } from 'lucide-react';
import { Listing } from '../types';
import { useState } from 'react';
import { Tooltip } from './Tooltip';
import { ShareModal } from './ShareModal';
import VerificationBadgeModal from './VerificationBadgeModal';
import { OptimizedImage } from './OptimizedImage';

interface ListingCardProps {
  listing: Listing;
  variant?: 'grid' | 'feed';
}

export function ListingCard({ listing, variant = 'grid' }: ListingCardProps) {
  const [liked, setLiked] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const getVerificationType = (): 'none' | 'seller' | 'importer' => {
    if (listing.user?.is_verified_importer) return 'importer';
    if (listing.user?.is_verified_seller) return 'seller';
    return 'none';
  };

  const formatPrice = (price: number) => {
    const safePrice = Number(price);
    if (isNaN(safePrice) || safePrice < 0) {
      return 'Price not available';
    }
    return new Intl.NumberFormat('en-GH', {
      style: 'currency',
      currency: 'GHS',
      minimumFractionDigits: 0,
    }).format(safePrice);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString('en-GH');
  };

  if (variant === 'feed') {
    return (
      <>
        <VerificationBadgeModal
          isOpen={showVerificationModal}
          onClose={() => setShowVerificationModal(false)}
          verificationType={getVerificationType()}
        />
        {showShareModal && (
          <ShareModal
            listingTitle={listing.title}
            listingPrice={formatPrice(listing.price)}
            listingUrl={`${window.location.origin}/listing/${listing.id}`}
            onClose={() => setShowShareModal(false)}
          />
        )}
        <Link to={`/listing/${listing.id}`} className="block bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden">
          <div className="relative">
            {listing.images && listing.images.length > 0 ? (
              <OptimizedImage
                src={listing.images[0]}
                alt={listing.title}
                aspectRatio="square"
                className="hover:scale-105 transition duration-300"
              />
            ) : (
              <div className="aspect-square w-full flex items-center justify-center text-gray-400 bg-gray-100">
                No image
              </div>
            )}
            <div className="absolute top-3 right-3 flex gap-2">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setShowShareModal(true);
                }}
                className="p-2 bg-white rounded-full shadow hover:bg-gray-50 transition"
              >
                <Share2 className="h-5 w-5 text-gray-600" />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setLiked(!liked);
                }}
                className="p-2 bg-white rounded-full shadow hover:bg-gray-50 transition"
              >
                <Heart className={`h-5 w-5 ${liked ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} />
              </button>
            </div>
            <div className="absolute top-3 left-3">
              <span className="inline-block bg-brand-teal-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                {listing.condition}
              </span>
            </div>
          </div>
        <div className="p-3">
          <h3 className="font-semibold text-base text-gray-900 line-clamp-2 mb-1">{listing.title}</h3>
          <div className="flex items-center justify-between mb-2">
            <p className="text-xl font-bold text-brand-gold-500">{formatPrice(listing.price)}</p>
            {listing.is_already_in_ghana && (
              <Tooltip content="This item is already available in Ghana. No international shipping required." position="top">
                <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">
                  <Package className="h-3 w-3" />
                  <span className="hidden sm:inline">In Ghana</span>
                </div>
              </Tooltip>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
            <MapPin className="h-3 w-3" />
            <span>{listing.city_town || listing.region || 'Ghana'}</span>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{formatDate(listing.created_at)}</span>
            </div>
            {listing.user?.is_verified_importer ? (
              <Tooltip content="Verified Importer - Click to learn more" position="top">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setShowVerificationModal(true);
                  }}
                  className="flex items-center gap-1 text-yellow-600 hover:text-yellow-700 transition"
                  aria-label="Verified Importer - This seller has been verified as an importer with reviewed identity information"
                >
                  <BadgeCheck className="h-3.5 w-3.5" />
                </button>
              </Tooltip>
            ) : listing.user?.is_verified_seller ? (
              <Tooltip content="Verified Seller - Click to learn more" position="top">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setShowVerificationModal(true);
                  }}
                  className="flex items-center gap-1 text-brand-gold-500 hover:text-brand-teal-700 transition"
                  aria-label="Verified Seller - This seller's identity has been verified using a government ID and face photo"
                >
                  <Shield className="h-3.5 w-3.5" />
                </button>
              </Tooltip>
            ) : (
              <Tooltip content="Unverified Seller - Click to learn more" position="top">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setShowVerificationModal(true);
                  }}
                  className="flex items-center gap-1 text-gray-400 hover:text-gray-500 transition"
                  aria-label="Unverified Seller - This seller has not applied for verification yet"
                >
                  <User className="h-3.5 w-3.5" />
                </button>
              </Tooltip>
            )}
          </div>
        </div>
        </Link>
      </>
    );
  }

  return (
    <>
      <VerificationBadgeModal
        isOpen={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
        verificationType={getVerificationType()}
      />
      <Link to={`/listing/${listing.id}`} className="block bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden">
      {listing.images && listing.images.length > 0 ? (
        <OptimizedImage
          src={listing.images[0]}
          alt={listing.title}
          aspectRatio="4/3"
          className="hover:scale-105 transition duration-300"
        />
      ) : (
        <div className="aspect-[4/3] w-full flex items-center justify-center text-gray-400 bg-gray-100">
          No image
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-lg text-gray-900 line-clamp-2 flex-1">{listing.title}</h3>
        </div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-2xl font-bold text-brand-gold-500">{formatPrice(listing.price)}</p>
          {listing.is_already_in_ghana && (
            <Tooltip content="This item is already available in Ghana. No international shipping required." position="top">
              <div className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs font-medium">
                <Package className="h-3.5 w-3.5" />
                <span>In Ghana</span>
              </div>
            </Tooltip>
          )}
        </div>
        <div className="flex items-center text-sm text-gray-500 mb-1">
          <MapPin className="h-4 w-4 mr-1" />
          <span>{listing.city_town ? `${listing.city_town}, ` : ''}{listing.region || 'Ghana'}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2">
            <span className="inline-block bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
              {listing.condition}
            </span>
            {listing.user?.is_verified_importer ? (
              <Tooltip content="Verified Importer - Click to learn more" position="top">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setShowVerificationModal(true);
                  }}
                  className="flex items-center gap-1 text-yellow-600 hover:text-yellow-700 text-xs transition"
                  aria-label="Verified Importer - This seller has been verified as an importer with reviewed identity information"
                >
                  <BadgeCheck className="h-4 w-4" />
                </button>
              </Tooltip>
            ) : listing.user?.is_verified_seller ? (
              <Tooltip content="Verified Seller - Click to learn more" position="top">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setShowVerificationModal(true);
                  }}
                  className="flex items-center gap-1 text-brand-gold-500 hover:text-brand-teal-700 text-xs transition"
                  aria-label="Verified Seller - This seller's identity has been verified using a government ID and face photo"
                >
                  <Shield className="h-4 w-4" />
                </button>
              </Tooltip>
            ) : (
              <Tooltip content="Unverified Seller - Click to learn more" position="top">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setShowVerificationModal(true);
                  }}
                  className="flex items-center gap-1 text-gray-400 hover:text-gray-500 text-xs transition"
                  aria-label="Unverified Seller - This seller has not applied for verification yet"
                >
                  <User className="h-4 w-4" />
                </button>
              </Tooltip>
            )}
          </div>
          <div className="flex items-center text-gray-500">
            <Clock className="h-3 w-3 mr-1" />
            <span className="text-xs">{formatDate(listing.created_at)}</span>
          </div>
        </div>
      </div>
      </Link>
    </>
  );
}
