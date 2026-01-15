import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';
import { Flag, AlertTriangle, CheckCircle, Clock, Eye, ExternalLink, Ban, Trash2 } from 'lucide-react';

interface ListingReport {
  id: string;
  listing_id: string;
  listing_owner_id: string;
  reporter_user_id: string | null;
  reporter_contact: string | null;
  reason: string;
  details: string;
  attachments: any;
  status: 'OPEN' | 'IN_REVIEW' | 'ACTION_TAKEN' | 'DISMISSED';
  admin_notes: string | null;
  action_taken: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  listing?: any;
  reporter?: any;
  listing_owner?: any;
}

const REASON_LABELS: Record<string, string> = {
  SCAM_FRAUD: 'Scam / Fraud',
  PROHIBITED_ITEM: 'Prohibited Item',
  FAKE_MISLEADING: 'Fake / Misleading',
  HARASSMENT_INAPPROPRIATE: 'Harassment / Inappropriate',
  SPAM_DUPLICATE: 'Spam / Duplicate',
  STOLEN_ITEM: 'Stolen Item',
  OTHER: 'Other'
};

export default function ListingReports() {
  const { showToast } = useToast();
  const [reports, setReports] = useState<ListingReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<ListingReport | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('OPEN');
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [hideReason, setHideReason] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('listing_reports')
        .select(`
          *,
          listing:listings(id, title, price_ghs, status, is_hidden, is_removed),
          reporter:reporter_user_id(id, full_name, email, phone),
          listing_owner:users!listing_reports_listing_owner_id_fkey(id, full_name, email, phone)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReports(data || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
      showToast('Failed to load reports', 'error');
    } finally {
      setLoading(false);
    }
  };

  const updateReportStatus = async (reportId: string, newStatus: string) => {
    try {
      const updates: any = {
        status: newStatus,
        updated_at: new Date().toISOString()
      };

      if (newStatus === 'ACTION_TAKEN' || newStatus === 'DISMISSED') {
        updates.resolved_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from('listing_reports')
        .update(updates)
        .eq('id', reportId);

      if (error) throw error;

      showToast('Report status updated', 'success');
      fetchReports();
      if (selectedReport?.id === reportId) {
        setSelectedReport({ ...selectedReport, status: newStatus as any, ...updates });
      }
    } catch (error) {
      console.error('Error updating report:', error);
      showToast('Failed to update report', 'error');
    }
  };

  const updateAdminNotes = async () => {
    if (!selectedReport) return;

    try {
      const { error } = await supabase
        .from('listing_reports')
        .update({
          admin_notes: adminNotes,
          updated_at: new Date().toISOString()
        })
        .eq('id', selectedReport.id);

      if (error) throw error;

      showToast('Notes saved', 'success');
      fetchReports();
      setSelectedReport({ ...selectedReport, admin_notes: adminNotes });
    } catch (error) {
      console.error('Error updating notes:', error);
      showToast('Failed to save notes', 'error');
    }
  };

  const handleTakeAction = async () => {
    if (!selectedReport || !selectedAction) {
      showToast('Please select an action', 'error');
      return;
    }

    try {
      const updates: any = {
        action_taken: selectedAction,
        status: 'ACTION_TAKEN',
        resolved_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { error: reportError } = await supabase
        .from('listing_reports')
        .update(updates)
        .eq('id', selectedReport.id);

      if (reportError) throw reportError;

      if (selectedAction === 'HIDE_LISTING' || selectedAction === 'REMOVE_LISTING') {
        const listingUpdates: any = {
          is_hidden: selectedAction === 'HIDE_LISTING',
          is_removed: selectedAction === 'REMOVE_LISTING',
          hidden_reason: hideReason || `Report: ${REASON_LABELS[selectedReport.reason] || selectedReport.reason}`
        };

        const { error: listingError } = await supabase
          .from('listings')
          .update(listingUpdates)
          .eq('id', selectedReport.listing_id);

        if (listingError) throw listingError;
      }

      showToast('Action taken successfully', 'success');
      setActionModalOpen(false);
      setSelectedAction('');
      setHideReason('');
      fetchReports();
      setSelectedReport(null);
    } catch (error) {
      console.error('Error taking action:', error);
      showToast('Failed to take action', 'error');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'IN_REVIEW':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'ACTION_TAKEN':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'DISMISSED':
        return <CheckCircle className="h-5 w-5 text-gray-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-red-100 text-red-800';
      case 'IN_REVIEW':
        return 'bg-yellow-100 text-yellow-800';
      case 'ACTION_TAKEN':
        return 'bg-green-100 text-green-800';
      case 'DISMISSED':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredReports = reports.filter(report => {
    if (statusFilter === 'all') return true;
    return report.status === statusFilter;
  });

  const openReports = reports.filter(r => r.status === 'OPEN').length;
  const inReviewReports = reports.filter(r => r.status === 'IN_REVIEW').length;
  const actionTakenReports = reports.filter(r => r.status === 'ACTION_TAKEN').length;

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Listing Reports</h1>
        <p className="text-gray-600 mt-1">Review and manage reported listings</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Open Reports</p>
              <p className="text-2xl font-bold text-red-600">{openReports}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">In Review</p>
              <p className="text-2xl font-bold text-yellow-600">{inReviewReports}</p>
            </div>
            <Clock className="h-8 w-8 text-yellow-500" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow-sm border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Action Taken</p>
              <p className="text-2xl font-bold text-green-600">{actionTakenReports}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">Filter:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
            >
              <option value="OPEN">Open</option>
              <option value="IN_REVIEW">In Review</option>
              <option value="ACTION_TAKEN">Action Taken</option>
              <option value="DISMISSED">Dismissed</option>
              <option value="all">All Reports</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading reports...</div>
        ) : filteredReports.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No reports found</div>
        ) : (
          <div>
            {/* Mobile scroll hint */}
            <div className="block sm:hidden px-4 py-2 bg-brand-teal-50 border-b border-brand-teal-100">
              <p className="text-xs text-brand-teal-700 text-center">
                Swipe left/right to see more
              </p>
            </div>

            <div className="overflow-x-auto overscroll-x-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
              <table className="min-w-max w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Reason</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Listing</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Reporter</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Created</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredReports.map((report) => (
                  <tr key={report.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(report.status)}`}>
                        {getStatusIcon(report.status)}
                        {report.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900">
                      {REASON_LABELS[report.reason] || report.reason}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {report.listing ? (
                        <div>
                          <div className="font-medium text-gray-900 truncate max-w-xs">
                            {report.listing.title}
                          </div>
                          <div className="text-gray-500 text-xs">
                            GH₵ {report.listing.price_ghs?.toLocaleString()}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">Deleted listing</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {report.reporter?.full_name || report.reporter_contact || 'Guest'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {new Date(report.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => {
                          setSelectedReport(report);
                          setAdminNotes(report.admin_notes || '');
                        }}
                        className="text-brand-gold-600 hover:text-brand-gold-700 text-sm font-medium"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold">Report Details</h2>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedReport.status)}`}>
                    {getStatusIcon(selectedReport.status)}
                    {selectedReport.status.replace('_', ' ')}
                  </span>
                  <span className="text-sm text-gray-500">•</span>
                  <span className="text-sm text-gray-600">
                    {REASON_LABELS[selectedReport.reason] || selectedReport.reason}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {selectedReport.listing && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-3 flex items-center gap-2">
                    <Flag className="h-5 w-5 text-gray-600" />
                    Reported Listing
                  </h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-sm text-gray-500">Title</p>
                      <p className="font-medium">{selectedReport.listing.title}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500">Price</p>
                        <p className="font-medium">GH₵ {selectedReport.listing.price_ghs?.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Status</p>
                        <p className="font-medium capitalize">{selectedReport.listing.status}</p>
                      </div>
                    </div>
                    {(selectedReport.listing.is_hidden || selectedReport.listing.is_removed) && (
                      <div className="bg-yellow-50 border border-yellow-200 p-2 rounded text-sm text-yellow-800">
                        <strong>Listing {selectedReport.listing.is_removed ? 'Removed' : 'Hidden'}</strong>
                      </div>
                    )}
                    <Link
                      to={`/listing/${selectedReport.listing_id}`}
                      target="_blank"
                      className="inline-flex items-center gap-2 text-brand-gold-600 hover:text-brand-gold-700 text-sm font-medium"
                    >
                      <ExternalLink className="h-4 w-4" />
                      View Listing
                    </Link>
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-2">Report Details</h3>
                <div className="bg-gray-50 p-4 rounded-lg text-sm whitespace-pre-wrap">
                  {selectedReport.details}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Reporter</p>
                  <p className="font-medium">
                    {selectedReport.reporter?.full_name || selectedReport.reporter_contact || 'Guest'}
                  </p>
                  {selectedReport.reporter?.email && (
                    <p className="text-xs text-gray-500">{selectedReport.reporter.email}</p>
                  )}
                </div>
                <div>
                  <p className="text-gray-500">Listing Owner</p>
                  <p className="font-medium">{selectedReport.listing_owner?.full_name || 'Unknown'}</p>
                  {selectedReport.listing_owner?.email && (
                    <p className="text-xs text-gray-500">{selectedReport.listing_owner.email}</p>
                  )}
                </div>
                <div>
                  <p className="text-gray-500">Created</p>
                  <p className="font-medium">{new Date(selectedReport.created_at).toLocaleString()}</p>
                </div>
                {selectedReport.resolved_at && (
                  <div>
                    <p className="text-gray-500">Resolved</p>
                    <p className="font-medium">{new Date(selectedReport.resolved_at).toLocaleString()}</p>
                  </div>
                )}
              </div>

              {selectedReport.action_taken && (
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                  <p className="text-sm text-blue-900">
                    <strong>Action Taken:</strong> {selectedReport.action_taken.replace('_', ' ')}
                  </p>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-2">Update Status</h3>
                <div className="flex gap-2 flex-wrap">
                  <button
                    onClick={() => updateReportStatus(selectedReport.id, 'OPEN')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      selectedReport.status === 'OPEN'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Open
                  </button>
                  <button
                    onClick={() => updateReportStatus(selectedReport.id, 'IN_REVIEW')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      selectedReport.status === 'IN_REVIEW'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    In Review
                  </button>
                  <button
                    onClick={() => updateReportStatus(selectedReport.id, 'DISMISSED')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      selectedReport.status === 'DISMISSED'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Dismiss
                  </button>
                </div>
              </div>

              {selectedReport.status !== 'ACTION_TAKEN' && selectedReport.listing && (
                <div>
                  <h3 className="font-semibold mb-2">Take Action</h3>
                  <button
                    onClick={() => setActionModalOpen(true)}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition font-medium"
                  >
                    Take Action on Listing
                  </button>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-2">Admin Notes</h3>
                <textarea
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                  placeholder="Add internal notes about this report..."
                />
                <button
                  onClick={updateAdminNotes}
                  className="mt-2 bg-brand-gold-500 text-white px-4 py-2 rounded-lg hover:bg-brand-gold-600 transition"
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {actionModalOpen && selectedReport && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold mb-4">Take Action</h3>

            <div className="space-y-3 mb-6">
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="action"
                  value="HIDE_LISTING"
                  checked={selectedAction === 'HIDE_LISTING'}
                  onChange={(e) => setSelectedAction(e.target.value)}
                  className="text-brand-gold-500"
                />
                <div>
                  <div className="font-medium flex items-center gap-2">
                    <Ban className="h-4 w-4" />
                    Hide Listing
                  </div>
                  <div className="text-xs text-gray-500">Temporarily hide from public view</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="action"
                  value="REMOVE_LISTING"
                  checked={selectedAction === 'REMOVE_LISTING'}
                  onChange={(e) => setSelectedAction(e.target.value)}
                  className="text-brand-gold-500"
                />
                <div>
                  <div className="font-medium flex items-center gap-2">
                    <Trash2 className="h-4 w-4" />
                    Remove Listing
                  </div>
                  <div className="text-xs text-gray-500">Permanently remove listing</div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="action"
                  value="NO_ACTION"
                  checked={selectedAction === 'NO_ACTION'}
                  onChange={(e) => setSelectedAction(e.target.value)}
                  className="text-brand-gold-500"
                />
                <div>
                  <div className="font-medium">No Action</div>
                  <div className="text-xs text-gray-500">Mark as reviewed, keep listing active</div>
                </div>
              </label>
            </div>

            {(selectedAction === 'HIDE_LISTING' || selectedAction === 'REMOVE_LISTING') && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason (shown to seller)
                </label>
                <textarea
                  value={hideReason}
                  onChange={(e) => setHideReason(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                  placeholder="Explain why this action was taken..."
                />
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setActionModalOpen(false);
                  setSelectedAction('');
                  setHideReason('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleTakeAction}
                disabled={!selectedAction}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}