import { Link, useLocation } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, AlertTriangle, BadgeCheck, Clock, XCircle, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Listing } from '../types';

export function MyListings() {
  const { user } = useAuth();
  const location = useLocation();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const importerStatus = user?.importer_status || 'none';
  const verifiedAt = user?.verified_importer_at || null;
  const sellerVerificationStatus = user?.seller_verification_status || 'none';
  const sellerVerifiedAt = user?.seller_verified_at || null;

  useEffect(() => {
    if (user) {
      fetchMyListings();
    }
  }, [user]);

  useEffect(() => {
    if (location.state?.message) {
      setShowSuccessMessage(true);
      const timer = setTimeout(() => setShowSuccessMessage(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  const fetchMyListings = async () => {
    if (!user) return;

    try {
      setLoading(true);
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
          updated_at,
          seller:users!listings_user_id_fkey(
            id,
            full_name,
            is_verified_importer,
            is_verified_seller
          )
        `)
        .eq('user_id', user.id)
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
        };
      });

      setListings(listingsWithImages);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load listings');
    } finally {
      setLoading(false);
    }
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
    return new Date(dateString).toLocaleDateString('en-GH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;

    try {
      const { error } = await supabase
        .from('listings')
        .update({ status: 'inactive' })
        .eq('id', id);

      if (error) throw error;

      setListings(listings.filter(listing => listing.id !== id));
    } catch (err: any) {
      alert(err.message || 'Failed to delete listing');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">My Listings</h1>
            {!loading && (
              <p className="text-gray-600 text-sm mt-1">{listings.length} {listings.length === 1 ? 'listing' : 'listings'}</p>
            )}
          </div>
          <Link
            to="/create-listing"
            className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-brand-gold-500 text-white px-6 py-3 rounded-lg hover:bg-brand-gold-600 transition font-medium"
          >
            <Plus className="h-5 w-5" />
            <span>New Listing</span>
          </Link>
        </div>

        {showSuccessMessage && location.state?.message && (
          <div className="bg-brand-teal-50 border border-brand-teal-100 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-brand-gold-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-brand-teal-700">{location.state.message}</p>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Importer Verification Status</h2>
            {importerStatus === 'approved' && (
              <span className="flex items-center gap-1 bg-brand-teal-100 text-brand-teal-700 px-3 py-1 rounded-full text-sm font-medium">
                <BadgeCheck className="h-4 w-4" />
                Verified Importer
              </span>
            )}
          </div>

          {importerStatus === 'none' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">Become a Verified Importer</h3>
              <p className="text-sm text-blue-800 mb-3">
                Get a verified badge on your listings to help buyers identify you as a trusted importer who regularly imports goods into Ghana.
              </p>
              <p className="text-xs text-blue-700 mb-4 italic">
                Note: Importer verification includes identity verification and business review.
              </p>
              <Link
                to="/apply-importer"
                className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
              >
                Apply Now
              </Link>
            </div>
          )}

          {importerStatus === 'pending' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-yellow-900 mb-1">Application Under Review</h3>
                  <p className="text-sm text-yellow-800">
                    Your importer application is currently being reviewed by our team. We will notify you once a decision has been made.
                  </p>
                </div>
              </div>
            </div>
          )}

          {importerStatus === 'rejected' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-semibold text-red-900 mb-1">Application Rejected</h3>
                  <p className="text-sm text-red-800 mb-3">
                    Your previous importer application was not approved. You can submit a new application if you believe this was an error or if your circumstances have changed.
                  </p>
                  <Link
                    to="/apply-importer"
                    className="inline-block bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition text-sm font-medium"
                  >
                    Re-apply
                  </Link>
                </div>
              </div>
            </div>
          )}

          {importerStatus === 'approved' && verifiedAt && (
            <div className="text-sm text-gray-600">
              <p>You are a verified importer. Your badge appears on all your listings.</p>
              <p className="text-xs text-gray-500 mt-1">
                Verified since {new Date(verifiedAt).toLocaleDateString('en-GH', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          )}
        </div>

        {importerStatus === 'none' && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Seller Verification Status</h2>
              {sellerVerificationStatus === 'approved' && (
                <span className="flex items-center gap-1 bg-brand-teal-100 text-brand-teal-700 px-3 py-1 rounded-full text-sm font-medium">
                  <BadgeCheck className="h-4 w-4" />
                  Verified Seller
                </span>
              )}
            </div>

            {sellerVerificationStatus === 'none' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Verify Your Identity</h3>
                <p className="text-sm text-blue-800 mb-4">
                  Build trust with buyers by verifying your identity. Get a "Verified Seller" badge on your listings to stand out from the crowd.
                </p>
                <Link
                  to="/apply-seller-verification"
                  className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                >
                  Verify My Identity
                </Link>
              </div>
            )}

            {sellerVerificationStatus === 'pending' && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-yellow-900 mb-1">Verification Under Review</h3>
                    <p className="text-sm text-yellow-800">
                      Your seller verification application is currently being reviewed by our team. We will notify you once a decision has been made.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {sellerVerificationStatus === 'rejected' && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="font-semibold text-red-900 mb-1">Verification Rejected</h3>
                    <p className="text-sm text-red-800 mb-3">
                      Your previous seller verification was not approved. You can submit a new application with updated documents.
                    </p>
                    <Link
                      to="/apply-seller-verification"
                      className="inline-block bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition text-sm font-medium"
                    >
                      Re-apply
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {sellerVerificationStatus === 'approved' && sellerVerifiedAt && (
              <div className="text-sm text-gray-600">
                <p>Your identity has been verified. Your "Verified Seller" badge appears on all your listings.</p>
                <p className="text-xs text-gray-500 mt-1">
                  Verified since {new Date(sellerVerifiedAt).toLocaleDateString('en-GH', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
            )}
          </div>
        )}

        {!loading && listings.some(l => l.status === 'suspended') && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900">Suspended Listings</h3>
                <p className="text-sm text-red-700 mt-1">
                  One or more of your listings have been suspended by our admin team due to policy violations.
                  Suspended listings are not visible to the public. Please contact support for more information.
                </p>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-gray-500">Loading your listings...</div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchMyListings}
              className="text-brand-gold-500 hover:text-brand-teal-700 font-medium"
            >
              Try again
            </button>
          </div>
        ) : listings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-8 md:p-12 text-center">
            <p className="text-gray-500 text-lg mb-6">You haven't created any listings yet</p>
            <Link to="/create-listing" className="inline-block bg-brand-gold-500 text-white px-6 py-3 rounded-lg hover:bg-brand-gold-600 transition font-medium">
              Create your first listing
            </Link>
          </div>
        ) : (
          <div className="space-y-3 md:space-y-0 md:bg-white md:rounded-lg md:shadow overflow-hidden">
            <div className="hidden md:grid md:grid-cols-12 md:divide-y md:divide-gray-200 md:bg-gray-50 md:sticky md:top-0 md:z-10">
              <div className="md:col-span-4 px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Listing
              </div>
              <div className="md:col-span-2 px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Price
              </div>
              <div className="md:col-span-2 px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Location
              </div>
              <div className="md:col-span-1 px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Status
              </div>
              <div className="md:col-span-3 px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                Actions
              </div>
            </div>

            {listings.map((listing) => (
              <div key={listing.id} className="bg-white rounded-lg shadow-sm md:shadow-none md:border-b md:border-gray-200 md:rounded-none p-4 md:p-0 hover:md:bg-gray-50 md:grid md:grid-cols-12 md:divide-x md:divide-gray-200">
                <Link to={`/listing/${listing.id}`} className="md:col-span-4 md:px-6 md:py-4 flex items-start space-x-3">
                  <div className="h-12 w-12 md:h-16 md:w-16 flex-shrink-0">
                    {listing.images && listing.images.length > 0 ? (
                      <img
                        src={listing.images[0]}
                        alt={listing.title}
                        className="h-12 w-12 md:h-16 md:w-16 rounded object-cover"
                      />
                    ) : (
                      <div className="h-12 w-12 md:h-16 md:w-16 rounded bg-gray-200 flex items-center justify-center text-xs text-gray-400">
                        No image
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 hover:text-brand-gold-600 line-clamp-2 text-sm">{listing.title}</p>
                    <p className="text-xs text-gray-500">{listing.category}</p>
                  </div>
                </Link>

                <div className="md:col-span-2 md:px-6 md:py-4 flex items-center">
                  <span className="font-semibold text-gray-900 text-sm">{formatPrice(listing.price)}</span>
                </div>

                <div className="md:col-span-2 md:px-6 md:py-4 flex items-center text-sm text-gray-600">
                  {listing.city}
                </div>

                <div className="md:col-span-1 md:px-6 md:py-4 flex items-center">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    listing.status === 'approved' || listing.status === 'active'
                      ? 'bg-brand-teal-100 text-brand-teal-700'
                      : listing.status === 'sold'
                      ? 'bg-blue-100 text-blue-800'
                      : listing.status === 'suspended'
                      ? 'bg-red-100 text-red-800'
                      : listing.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {listing.status}
                  </span>
                </div>

                <div className="md:col-span-3 md:px-6 md:py-4">
                  <div className="flex items-center justify-start md:justify-end space-x-3">
                    <Link
                      to={`/listing/${listing.id}`}
                      className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="View"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Eye className="h-4 w-4" />
                    </Link>
                    <Link
                      to={`/listings/${listing.id}/edit`}
                      className="p-2 text-gray-600 hover:text-brand-gold-600 hover:bg-brand-teal-50 rounded-lg transition"
                      title="Edit"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Edit className="h-4 w-4" />
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(listing.id);
                      }}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="md:hidden mt-3 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-600">
                  <span>{formatDate(listing.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
