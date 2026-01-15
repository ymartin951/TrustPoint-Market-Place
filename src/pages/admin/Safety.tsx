import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Shield, AlertTriangle, CheckCircle, XCircle, Eye, Clock, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';

interface SafetyListing {
  id: string;
  title: string;
  category: string;
  region: string;
  city: string | null;
  price_ghs: number;
  safety_status: 'ACTIVE' | 'UNDER_REVIEW' | 'REMOVED';
  risk_score: number;
  flag_reason: string | null;
  flagged_at: string | null;
  created_at: string;
  user_id: string;
  seller: {
    full_name: string;
    phone: string;
  };
}

interface RiskEvent {
  id: string;
  event_type: string;
  score_delta: number;
  reason: string | null;
  created_at: string;
  created_by: string | null;
  users: {
    full_name: string;
  } | null;
}

type SafetyStatusFilter = 'UNDER_REVIEW' | 'REMOVED' | 'ALL';

export default function Safety() {
  const [listings, setListings] = useState<SafetyListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<SafetyStatusFilter>('UNDER_REVIEW');
  const [selectedListing, setSelectedListing] = useState<SafetyListing | null>(null);
  const [riskEvents, setRiskEvents] = useState<RiskEvent[]>([]);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    fetchListings();
  }, [statusFilter]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('listings')
        .select(`
          *,
          seller:users!listings_user_id_fkey (
            full_name,
            phone
          )
        `)
        .order('flagged_at', { ascending: false, nullsFirst: false });

      if (statusFilter !== 'ALL') {
        query = query.eq('safety_status', statusFilter);
      } else {
        query = query.in('safety_status', ['UNDER_REVIEW', 'REMOVED']);
      }

      const { data, error } = await query;

      if (error) throw error;
      setListings(data || []);
    } catch (error) {
      console.error('Error fetching safety listings:', error);
      showToast('Failed to load safety queue', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchRiskEvents = async (listingId: string) => {
    try {
      const { data, error } = await supabase
        .from('listing_risk_events')
        .select(`
          *,
          users (
            full_name
          )
        `)
        .eq('listing_id', listingId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRiskEvents(data || []);
    } catch (error) {
      console.error('Error fetching risk events:', error);
    }
  };

  const handleViewDetails = (listing: SafetyListing) => {
    setSelectedListing(listing);
    fetchRiskEvents(listing.id);
    setShowDetailModal(true);
  };

  const handleRestoreListing = async (listingId: string) => {
    try {
      const { error } = await supabase.rpc('admin_restore_listing', {
        listing_uuid: listingId
      });

      if (error) throw error;

      showToast('Listing restored to active status', 'success');
      fetchListings();
      if (selectedListing?.id === listingId) {
        setShowDetailModal(false);
      }
    } catch (error: any) {
      console.error('Error restoring listing:', error);
      showToast(error.message || 'Failed to restore listing', 'error');
    }
  };

  const handleRemoveListing = async (listingId: string, reason: string) => {
    try {
      const { error } = await supabase.rpc('admin_remove_listing', {
        listing_uuid: listingId,
        reason_text: reason
      });

      if (error) throw error;

      showToast('Listing removed successfully', 'success');
      fetchListings();
      if (selectedListing?.id === listingId) {
        setShowDetailModal(false);
      }
    } catch (error: any) {
      console.error('Error removing listing:', error);
      showToast(error.message || 'Failed to remove listing', 'error');
    }
  };

  const handleFlagListing = async (listingId: string, reason: string) => {
    try {
      const { error } = await supabase.rpc('admin_flag_listing', {
        listing_uuid: listingId,
        reason_text: reason
      });

      if (error) throw error;

      showToast('Listing flagged for review', 'success');
      fetchListings();
      if (selectedListing?.id === listingId) {
        setShowDetailModal(false);
      }
    } catch (error: any) {
      console.error('Error flagging listing:', error);
      showToast(error.message || 'Failed to flag listing', 'error');
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 85) return 'text-red-700 bg-red-100 border-red-300';
    if (score >= 60) return 'text-orange-700 bg-orange-100 border-orange-300';
    if (score >= 40) return 'text-yellow-700 bg-yellow-100 border-yellow-300';
    return 'text-green-700 bg-green-100 border-green-300';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'UNDER_REVIEW':
        return <span className="px-2 py-1 text-xs font-medium bg-orange-100 text-orange-700 border border-orange-300 rounded-full">Under Review</span>;
      case 'REMOVED':
        return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 border border-red-300 rounded-full">Removed</span>;
      case 'ACTIVE':
        return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 border border-green-300 rounded-full">Active</span>;
      default:
        return null;
    }
  };

  const getEventIcon = (eventType: string) => {
    switch (eventType) {
      case 'AUTO_FLAG':
      case 'REPORT_SPIKE':
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case 'ADMIN_FLAG':
        return <Shield className="w-4 h-4 text-red-600" />;
      case 'ADMIN_RESTORE':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'ADMIN_REMOVE':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const stats = {
    underReview: listings.filter(l => l.safety_status === 'UNDER_REVIEW').length,
    removed: listings.filter(l => l.safety_status === 'REMOVED').length,
    highRisk: listings.filter(l => l.risk_score >= 85).length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Shield className="w-7 h-7 text-brand-teal-600" />
            ScamShield™ Safety Queue
          </h1>
          <p className="text-sm text-gray-600 mt-1">Monitor and moderate flagged listings</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border-2 border-orange-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Under Review</p>
              <p className="text-2xl font-bold text-orange-700">{stats.underReview}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-orange-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border-2 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Removed</p>
              <p className="text-2xl font-bold text-red-700">{stats.removed}</p>
            </div>
            <XCircle className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg border-2 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">High Risk</p>
              <p className="text-2xl font-bold text-red-700">{stats.highRisk}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-red-500" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200 px-4 sm:px-6">
          <div className="flex flex-wrap gap-2 py-3">
            <button
              onClick={() => setStatusFilter('UNDER_REVIEW')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                statusFilter === 'UNDER_REVIEW'
                  ? 'bg-orange-100 text-orange-700 border border-orange-300'
                  : 'text-gray-600 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              Under Review ({stats.underReview})
            </button>
            <button
              onClick={() => setStatusFilter('REMOVED')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                statusFilter === 'REMOVED'
                  ? 'bg-red-100 text-red-700 border border-red-300'
                  : 'text-gray-600 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              Removed ({stats.removed})
            </button>
            <button
              onClick={() => setStatusFilter('ALL')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                statusFilter === 'ALL'
                  ? 'bg-gray-100 text-gray-900 border border-gray-300'
                  : 'text-gray-600 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              All Flagged
            </button>
          </div>
        </div>

        <div className="divide-y divide-gray-200">
          {loading ? (
            <div className="p-8 text-center text-gray-500">Loading...</div>
          ) : listings.length === 0 ? (
            <div className="p-8 text-center">
              <Shield className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No listings in this category</p>
              <p className="text-sm text-gray-400 mt-1">All clear!</p>
            </div>
          ) : (
            listings.map((listing) => (
              <div key={listing.id} className="p-4 sm:p-6 hover:bg-gray-50 transition">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-start gap-2 mb-2">
                      <h3 className="font-semibold text-gray-900 text-lg">{listing.title}</h3>
                      {getStatusBadge(listing.safety_status)}
                      <span className={`px-2 py-1 text-xs font-bold border rounded-full ${getRiskColor(listing.risk_score)}`}>
                        Risk: {listing.risk_score}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-gray-600 mb-3">
                      <div><span className="font-medium">Category:</span> {listing.category}</div>
                      <div><span className="font-medium">Price:</span> GH₵ {listing.price_ghs.toLocaleString()}</div>
                      <div><span className="font-medium">Location:</span> {listing.region}{listing.city ? `, ${listing.city}` : ''}</div>
                      <div><span className="font-medium">Seller:</span> {listing.seller?.full_name}</div>
                    </div>

                    {listing.flag_reason && (
                      <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-3">
                        <p className="text-sm font-medium text-orange-900 mb-1">Flag Reason:</p>
                        <p className="text-sm text-orange-700">{listing.flag_reason}</p>
                      </div>
                    )}

                    {listing.flagged_at && (
                      <p className="text-xs text-gray-500">
                        Flagged: {new Date(listing.flagged_at).toLocaleString()}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 sm:min-w-[200px]">
                    <button
                      onClick={() => handleViewDetails(listing)}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </button>

                    {listing.safety_status !== 'ACTIVE' && (
                      <button
                        onClick={() => handleRestoreListing(listing.id)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-100 text-green-700 border border-green-300 rounded-lg hover:bg-green-200 transition text-sm font-medium"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Restore Active
                      </button>
                    )}

                    {listing.safety_status !== 'REMOVED' && (
                      <button
                        onClick={() => {
                          const reason = prompt('Enter reason for removal:');
                          if (reason) handleRemoveListing(listing.id, reason);
                        }}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 border border-red-300 rounded-lg hover:bg-red-200 transition text-sm font-medium"
                      >
                        <XCircle className="w-4 h-4" />
                        Remove
                      </button>
                    )}

                    <Link
                      to={`/listing/${listing.id}`}
                      target="_blank"
                      className="text-center px-4 py-2 text-brand-teal-600 hover:text-brand-teal-700 text-sm font-medium"
                    >
                      View Listing Page →
                    </Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showDetailModal && selectedListing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Listing Safety Details</h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">{selectedListing.title}</h3>
                <div className="flex flex-wrap gap-2 mb-4">
                  {getStatusBadge(selectedListing.safety_status)}
                  <span className={`px-3 py-1 text-sm font-bold border rounded-full ${getRiskColor(selectedListing.risk_score)}`}>
                    Risk Score: {selectedListing.risk_score}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Category:</span>
                    <p className="font-medium text-gray-900">{selectedListing.category}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Price:</span>
                    <p className="font-medium text-gray-900">GH₵ {selectedListing.price_ghs.toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Seller:</span>
                    <p className="font-medium text-gray-900">{selectedListing.seller?.full_name}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Phone:</span>
                    <p className="font-medium text-gray-900">{selectedListing.seller?.phone}</p>
                  </div>
                </div>
              </div>

              {selectedListing.flag_reason && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-orange-900 mb-2">Current Flag Reason:</p>
                  <p className="text-sm text-orange-700">{selectedListing.flag_reason}</p>
                </div>
              )}

              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gray-600" />
                  Risk Event Timeline
                </h4>
                {riskEvents.length === 0 ? (
                  <p className="text-sm text-gray-500">No risk events recorded</p>
                ) : (
                  <div className="space-y-3">
                    {riskEvents.map((event) => (
                      <div key={event.id} className="flex gap-3 pb-3 border-b border-gray-100 last:border-0">
                        <div className="flex-shrink-0 mt-1">
                          {getEventIcon(event.event_type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-gray-900">
                              {event.event_type.replace(/_/g, ' ')}
                            </span>
                            {event.score_delta !== 0 && (
                              <span className={`text-xs font-bold ${event.score_delta > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                {event.score_delta > 0 ? '+' : ''}{event.score_delta}
                              </span>
                            )}
                          </div>
                          {event.reason && (
                            <p className="text-sm text-gray-600 mt-1">{event.reason}</p>
                          )}
                          <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                            <span>{new Date(event.created_at).toLocaleString()}</span>
                            {event.users && (
                              <>
                                <span>•</span>
                                <span>by {event.users.full_name}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                {selectedListing.safety_status !== 'ACTIVE' && (
                  <button
                    onClick={() => handleRestoreListing(selectedListing.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
                  >
                    <CheckCircle className="w-5 h-5" />
                    Restore to Active
                  </button>
                )}
                {selectedListing.safety_status !== 'REMOVED' && (
                  <button
                    onClick={() => {
                      const reason = prompt('Enter reason for removal:');
                      if (reason) handleRemoveListing(selectedListing.id, reason);
                    }}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                  >
                    <XCircle className="w-5 h-5" />
                    Remove Listing
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
