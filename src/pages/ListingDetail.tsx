import { useParams, Link } from 'react-router-dom';
import { MapPin, Clock, User, ArrowLeft, Phone, MessageCircle, Share2, Flag, BadgeCheck, Package, Shield, AlertTriangle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Listing } from '../types';
import { MessageBox } from '../components/MessageBox';
import { ReportListingModal } from '../components/ReportListingModal';
import { ShareModal } from '../components/ShareModal';
import VerificationBadgeModal from '../components/VerificationBadgeModal';
import { Tooltip } from '../components/Tooltip';
import { getWhatsAppLink, formatGhanaPhoneForDisplay, generateWhatsAppMessage } from '../lib/phoneUtils';
import { useAuth } from '../context/AuthContext';
import TrustPointPayStatusNotice from '../components/TrustPointPayStatusNotice';
import { SEO } from '../components/SEO';
import { getListingMeta } from '../lib/seo';
import { getProductSchema, getBreadcrumbSchema } from '../lib/structuredData';
import { trackListingView, trackContactSellerClick } from '../lib/analytics';

export function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const getVerificationType = (): 'none' | 'seller' | 'importer' => {
    if (!listing) return 'none';
    if (listing.seller?.is_verified_importer) return 'importer';
    if (listing.seller?.is_verified_seller) return 'seller';
    return 'none';
  };

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant' as ScrollBehavior
    });
  }, []);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant' as ScrollBehavior
    });

    if (id) {
      fetchListing();
    }
  }, [id]);

  const fetchListing = async () => {
    try {
      setLoading(true);
      const { data: listingData, error: listingError } = await supabase
        .from('listings')
        .select(`
          id,
          user_id,
          title,
          description,
          price_ghs,
          category,
          condition,
          region,
          city_town,
          status,
          is_already_in_ghana,
          is_hidden,
          is_removed,
          hidden_reason,
          safety_status,
          risk_score,
          flag_reason,
          created_at,
          updated_at,
          seller:users!listings_user_id_fkey(
            id,
            full_name,
            phone,
            avatar_url,
            is_verified_seller,
            is_verified_importer
          )
        `)
        .eq('id', id)
        .maybeSingle();

      if (listingError) throw listingError;
      if (!listingData) {
        setListing(null);
        return;
      }

      const { data: imagesData, error: imagesError } = await supabase
        .from('listing_images')
        .select('*')
        .eq('listing_id', id)
        .order('sort_order', { ascending: true });

      if (imagesError) throw imagesError;

      const listingWithImages = {
        ...listingData,
        price: Number(listingData.price_ghs) || 0,
        images: (imagesData || []).map(img => img.image_url),
      };

      setListing(listingWithImages);
      setError(null);

      setTimeout(() => {
        trackListingView({
          listingId: listingWithImages.id,
          category: listingWithImages.category,
          location: listingWithImages.region || 'unknown',
        });
      }, 500);

      setTimeout(() => {
        window.scrollTo(0, 0);
      }, 50);
    } catch (err: any) {
      setError(err.message || 'Failed to load listing');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading listing...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchListing}
            className="text-brand-gold-500 hover:text-brand-teal-700 font-medium"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Listing not found</h2>
          <Link to="/" className="text-brand-gold-500 hover:text-brand-teal-700">Go back home</Link>
        </div>
      </div>
    );
  }

  if ((listing as any).is_hidden || (listing as any).is_removed) {
    const isOwner = user?.id === listing.user_id;
    const isAdmin = user?.role === 'admin';

    if (!isOwner && !isAdmin) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="bg-white rounded-lg shadow-lg p-8">
              <div className="mb-4">
                <Flag className="h-16 w-16 text-red-500 mx-auto" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Listing Not Available</h2>
              <p className="text-gray-600 mb-6">
                {(listing as any).is_removed
                  ? 'This listing has been removed and is no longer available.'
                  : 'This listing is currently unavailable.'}
              </p>
              {(listing as any).hidden_reason && (
                <p className="text-sm text-gray-500 mb-6 italic">
                  Reason: {(listing as any).hidden_reason}
                </p>
              )}
              <Link
                to="/"
                className="inline-block bg-brand-gold-500 text-white px-6 py-3 rounded-lg hover:bg-brand-gold-600 transition"
              >
                Browse Other Listings
              </Link>
            </div>
          </div>
        </div>
      );
    }

    if (isOwner || isAdmin) {
      return (
        <div className="min-h-screen bg-gray-50">
          <div className="max-w-5xl mx-auto p-4">
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
              <div className="flex">
                <Flag className="h-5 w-5 text-yellow-400 mr-3" />
                <div>
                  <p className="font-semibold text-yellow-800">
                    {(listing as any).is_removed ? 'Listing Removed' : 'Listing Hidden'}
                  </p>
                  <p className="text-sm text-yellow-700 mt-1">
                    {isOwner
                      ? 'Your listing is not visible to other users.'
                      : 'This listing has been hidden by admin action and is not visible to public users.'}
                  </p>
                  {(listing as any).hidden_reason && (
                    <p className="text-sm text-yellow-700 mt-2">
                      <strong>Reason:</strong> {(listing as any).hidden_reason}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
  }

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
    return new Date(dateString).toLocaleDateString('en-GH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleWhatsApp = () => {
    if (!listing.seller?.phone) return;

    trackContactSellerClick({
      listingId: listing.id,
      category: listing.category,
      sellerVerified: listing.seller?.is_verified_seller || listing.seller?.is_verified_importer || false,
    });

    const message = generateWhatsAppMessage(user?.full_name, listing.title);
    const whatsappUrl = getWhatsAppLink(listing.seller.phone, message);
    if (whatsappUrl) {
      window.open(whatsappUrl, '_blank');
    }
  };

  const handleShare = () => {
    setShowShareModal(true);
  };

  const seoMeta = getListingMeta({
    title: listing.title,
    description: listing.description,
    city_town: listing.city_town,
    region: listing.region,
    images: listing.images,
    price: listing.price,
    id: listing.id,
  });

  const breadcrumbs = [
    { name: 'Home', url: '/' },
    { name: listing.category, url: `/?category=${listing.category}` },
    { name: listing.title, url: `/listing/${listing.id}` },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO
        title={seoMeta.title}
        description={seoMeta.description}
        canonical={`/listing/${listing.id}`}
        image={seoMeta.image}
        type="product"
        structuredData={[
          getProductSchema(listing),
          getBreadcrumbSchema(breadcrumbs),
        ]}
      />
      <VerificationBadgeModal
        isOpen={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
        verificationType={getVerificationType()}
      />
      <ReportListingModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        listing={{
          id: listing.id,
          title: listing.title,
          price_ghs: listing.price,
          user_id: listing.user_id,
          imageUrl: listing.images && listing.images.length > 0 ? listing.images[0] : undefined
        }}
        sellerName={listing.seller?.full_name || 'Seller'}
      />

      {showShareModal && (
        <ShareModal
          listingTitle={listing.title}
          listingPrice={formatPrice(listing.price)}
          listingUrl={window.location.href}
          onClose={() => setShowShareModal(false)}
        />
      )}

      <div className="max-w-5xl mx-auto">
        <div className="sticky top-16 z-40 bg-white border-b flex items-center justify-between px-4 py-3 md:relative md:bg-transparent md:border-0 md:p-0 md:py-6">
          <Link to="/" className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 md:py-0">
            <ArrowLeft className="h-5 w-5" />
            <span className="text-sm">Back</span>
          </Link>
          <div className="flex items-center gap-2">
            {user && user.id !== listing.user_id && (
              <button
                onClick={() => setShowReportModal(true)}
                className="p-2 hover:bg-gray-100 rounded-full text-gray-600 hover:text-red-600"
                title="Report this listing"
              >
                <Flag className="h-5 w-5" />
              </button>
            )}
            <button onClick={handleShare} className="p-2 hover:bg-gray-100 rounded-full md:hidden">
              <Share2 className="h-5 w-5 text-gray-600" />
            </button>
          </div>
        </div>

        {(listing as any).safety_status === 'UNDER_REVIEW' && (
          <div className="mx-4 mb-4 md:mx-0">
            <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-r-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold text-orange-900 mb-1">
                    This listing is under safety review
                  </p>
                  <p className="text-sm text-orange-800 mb-2">
                    We're checking this listing to ensure it meets our safety standards. Please exercise caution.
                  </p>
                  {(listing as any).flag_reason && (
                    <p className="text-xs text-orange-700 italic">
                      {(listing as any).flag_reason}
                    </p>
                  )}
                  <div className="mt-3 pt-3 border-t border-orange-200">
                    <p className="text-xs text-orange-800">
                      Need help? Contact TrustPoint Support on WhatsApp:{' '}
                      <a
                        href="https://wa.me/233542224630"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline hover:text-orange-900"
                      >
                        +233 54 222 4630
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="md:bg-white md:rounded-lg md:shadow-lg md:overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 md:gap-8">
            <div className="md:p-6">
              <div className="aspect-square bg-gray-200 overflow-hidden md:rounded-lg mb-3 md:mb-4">
                {listing.images && listing.images.length > 0 ? (
                  <img
                    src={listing.images[selectedImage]}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">
                    No image available
                  </div>
                )}
              </div>

              {listing.images && listing.images.length > 1 && (
                <div className="px-4 md:px-0 grid grid-cols-5 gap-2 md:grid-cols-4">
                  {listing.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition ${
                        selectedImage === index ? 'border-brand-gold-500' : 'border-gray-200'
                      }`}
                    >
                      <img src={image} alt={`${listing.title} ${index + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="p-4 md:p-6 flex flex-col">
              <div className="mb-6">
                <span className="inline-block bg-brand-teal-100 text-brand-teal-700 text-xs px-2 py-1 rounded-full mb-3 font-medium">
                  {listing.category}
                </span>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">{listing.title}</h1>
                <p className="text-3xl md:text-4xl font-bold text-brand-gold-500 mb-3">{formatPrice(listing.price)}</p>

                {listing.is_already_in_ghana && (
                  <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-blue-700">
                      <Package className="h-5 w-5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-sm">Already in Ghana</p>
                        <p className="text-xs text-blue-600 mt-0.5">
                          This item is physically available in Ghana. No international shipping required.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-col space-y-2 text-gray-600 text-sm mb-4">
                  {(listing.region || listing.city_town) && (
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4" />
                      <span>
                        {listing.city_town && listing.region
                          ? `${listing.city_town}, ${listing.region}`
                          : listing.region || listing.city_town || 'Location not specified'}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4" />
                    <span>{formatDate(listing.created_at)}</span>
                  </div>
                </div>

                <div>
                  <span className="inline-block bg-gray-100 text-gray-800 px-3 py-1 rounded text-xs font-medium capitalize">
                    Condition: {listing.condition}
                  </span>
                </div>
              </div>

              <div className="border-t border-gray-200 py-4 md:py-6 mb-6">
                <h2 className="font-semibold text-gray-900 mb-2">Description</h2>
                <p className="text-gray-700 text-sm whitespace-pre-line leading-relaxed">{listing.description}</p>
              </div>

              <div className="bg-gray-50 md:bg-gray-50 rounded-lg p-4 md:p-6 mb-4 md:mb-6">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 text-sm">Seller Information</h3>
                  <Link
                    to={`/seller/${listing.user_id}`}
                    className="text-xs text-brand-gold-500 hover:text-brand-teal-700 font-medium"
                  >
                    View Profile →
                  </Link>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2 text-gray-700">
                    <User className="h-4 w-4" />
                    <span className="font-medium">{listing.seller?.full_name}</span>
                    {listing.seller?.is_verified_importer ? (
                      <Tooltip content="Verified Importer - Click to learn more" position="top">
                        <button
                          onClick={() => setShowVerificationModal(true)}
                          className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-medium hover:bg-yellow-200 transition"
                          aria-label="Verified Importer - This seller has been verified as an importer with reviewed identity information"
                        >
                          <BadgeCheck className="h-4 w-4" />
                          Verified Importer
                        </button>
                      </Tooltip>
                    ) : listing.seller?.is_verified_seller ? (
                      <Tooltip content="Verified Seller - Click to learn more" position="top">
                        <button
                          onClick={() => setShowVerificationModal(true)}
                          className="inline-flex items-center gap-1 bg-brand-teal-100 text-brand-teal-700 px-3 py-1 rounded-full text-xs font-medium hover:bg-brand-teal-200 transition"
                          aria-label="Verified Seller - This seller's identity has been verified using a government ID and face photo"
                        >
                          <Shield className="h-4 w-4" />
                          Verified Seller
                        </button>
                      </Tooltip>
                    ) : (
                      <Tooltip content="Unverified Seller - Click to learn more" position="top">
                        <button
                          onClick={() => setShowVerificationModal(true)}
                          className="inline-flex items-center gap-1 bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-medium hover:bg-gray-200 transition"
                          aria-label="Unverified Seller - This seller has not applied for verification yet"
                        >
                          <User className="h-4 w-4" />
                          Unverified
                        </button>
                      </Tooltip>
                    )}
                  </div>
                  {listing.seller?.phone && (
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Phone className="h-4 w-4" />
                      <span>{formatGhanaPhoneForDisplay(listing.seller.phone)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3 mb-4">
                {listing.seller?.phone && (
                  <button
                    onClick={handleWhatsApp}
                    className="w-full bg-brand-gold-500 text-white py-3 rounded-lg font-semibold hover:bg-brand-gold-600 transition flex items-center justify-center space-x-2"
                  >
                    <MessageCircle className="h-5 w-5" />
                    <span>Message on WhatsApp</span>
                  </button>
                )}

                <button
                  onClick={handleShare}
                  className="w-full bg-gray-100 text-gray-900 py-3 rounded-lg font-semibold hover:bg-gray-200 transition flex items-center justify-center space-x-2"
                >
                  <Share2 className="h-5 w-5" />
                  <span>Share Listing</span>
                </button>
              </div>

              <div className="mb-4">
                <TrustPointPayStatusNotice
                  variant="inline"
                  context="listing"
                />
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-amber-900 mb-2">Safety Tips</h4>
                <ul className="text-xs text-amber-800 space-y-1">
                  <li>• Meet in safe public places</li>
                  <li>• Only pay after you inspect the item</li>
                  <li>• TrustPoint will NEVER ask for your Mobile Money PIN or OTP</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="p-4 md:p-6 border-t border-gray-200">
            <MessageBox
              listingId={listing.id}
              sellerId={listing.user_id}
              sellerName={listing.seller?.full_name || 'Seller'}
              listingTitle={listing.title}
            />
          </div>

          {user && user.id !== listing.user_id && (
            <div className="p-4 md:p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => setShowReportModal(true)}
                className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-2 mx-auto"
              >
                <Flag className="h-4 w-4" />
                Report this listing
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
