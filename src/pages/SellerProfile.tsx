import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Package, MapPin, Calendar, Phone, Shield, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Listing } from '../types';
import { ListingCard } from '../components/ListingCard';
import VerificationBadgeModal from '../components/VerificationBadgeModal';
import { Tooltip } from '../components/Tooltip';
import { formatGhanaPhoneForDisplay } from '../lib/phoneUtils';

interface Seller {
  id: string;
  full_name: string;
  phone: string | null;
  importer_company_name: string | null;
  is_verified_importer: boolean;
  is_verified_seller: boolean;
  importer_verified_at: string | null;
  created_at: string;
}

export function SellerProfile() {
  const { id } = useParams<{ id: string }>();
  const [seller, setSeller] = useState<Seller | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const getVerificationType = (): 'none' | 'seller' | 'importer' => {
    if (!seller) return 'none';
    if (seller.is_verified_importer) return 'importer';
    if (seller.is_verified_seller) return 'seller';
    return 'none';
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (id) {
      fetchSellerData();
    }
  }, [id]);

  const fetchSellerData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: sellerData, error: sellerError } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (sellerError) throw sellerError;
      if (!sellerData) {
        setError('Seller not found');
        setLoading(false);
        return;
      }

      setSeller(sellerData);

      const { data: listingsData, error: listingsError } = await supabase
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
          city,
          status,
          created_at,
          updated_at
        `)
        .eq('user_id', id)
        .in('status', ['approved', 'active'])
        .order('created_at', { ascending: false });

      if (listingsError) throw listingsError;

      const { data: imagesData, error: imagesError } = await supabase
        .from('listing_images')
        .select('*');

      if (imagesError) throw imagesError;

      const listingsWithImages = (listingsData || []).map(listing => {
        const listingImages = (imagesData || [])
          .filter(img => img.listing_id === listing.id)
          .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
          .map(img => img.image_url);

        return {
          ...listing,
          price: Number(listing.price_ghs) || 0,
          images: listingImages,
          user: sellerData,
        };
      });

      setListings(listingsWithImages);
    } catch (err: any) {
      console.error('Error fetching seller data:', err);
      setError(err.message || 'Failed to load seller profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading seller profile...</div>
      </div>
    );
  }

  if (error || !seller) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Seller not found'}</p>
          <Link to="/" className="text-brand-gold-500 hover:text-brand-teal-700 font-medium">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GH', {
      year: 'numeric',
      month: 'long',
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <VerificationBadgeModal
        isOpen={showVerificationModal}
        onClose={() => setShowVerificationModal(false)}
        verificationType={getVerificationType()}
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="text-sm">Back to Home</span>
        </Link>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                  {seller.importer_company_name || seller.full_name}
                </h1>
                {seller.is_verified_importer ? (
                  <Tooltip content="Verified Importer - Click to learn more" position="top">
                    <button
                      onClick={() => setShowVerificationModal(true)}
                      className="flex items-center gap-1 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium hover:bg-yellow-200 transition"
                      aria-label="Verified Importer - This seller has been verified as an importer with reviewed identity information"
                    >
                      <BadgeCheck className="h-4 w-4" />
                      <span>Verified Importer</span>
                    </button>
                  </Tooltip>
                ) : seller.is_verified_seller ? (
                  <Tooltip content="Verified Seller - Click to learn more" position="top">
                    <button
                      onClick={() => setShowVerificationModal(true)}
                      className="flex items-center gap-1 bg-brand-teal-100 text-brand-teal-700 px-3 py-1 rounded-full text-sm font-medium hover:bg-brand-teal-200 transition"
                      aria-label="Verified Seller - This seller's identity has been verified using a government ID and face photo"
                    >
                      <Shield className="h-4 w-4" />
                      <span>Verified Seller</span>
                    </button>
                  </Tooltip>
                ) : (
                  <Tooltip content="Unverified Seller - Click to learn more" position="top">
                    <button
                      onClick={() => setShowVerificationModal(true)}
                      className="flex items-center gap-1 bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium hover:bg-gray-200 transition"
                      aria-label="Unverified Seller - This seller has not applied for verification yet"
                    >
                      <User className="h-4 w-4" />
                      <span>Unverified</span>
                    </button>
                  </Tooltip>
                )}
              </div>

              {seller.importer_company_name && (
                <p className="text-gray-600 mb-3">Contact: {seller.full_name}</p>
              )}

              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                {seller.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <span>{formatGhanaPhoneForDisplay(seller.phone)}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Member since {formatDate(seller.created_at)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  <span>
                    {listings.length} {listings.length === 1 ? 'listing' : 'listings'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            {seller.is_verified_importer && seller.importer_company_name
              ? `Listings from ${seller.importer_company_name}`
              : `Listings from ${seller.full_name}`}
          </h2>

          {listings.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">This seller has no active listings at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} variant="feed" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
