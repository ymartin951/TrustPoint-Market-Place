import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flag, Eye, CheckCircle, Trash2, ChevronLeft, ChevronRight, Ban, RotateCcw } from 'lucide-react';
import { AdminLayout } from '../../components/AdminLayout';
import { supabase } from '../../lib/supabase';
import { Report } from '../../types';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

export default function AdminReports() {
  const { user: currentUser } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const { showToast } = useToast();

  const itemsPerPage = 20;

  useEffect(() => {
    loadReports();
  }, [statusFilter, currentPage]);

  const loadReports = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('reports')
        .select('*, reporter:users!reporter_user_id(*), listing:listings(*)', { count: 'exact' })
        .order('created_at', { ascending: false })
        .range((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage - 1);

      if (statusFilter && statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error, count } = await query;

      if (error) throw error;

      setReports((data as any) || []);
      setTotalCount(count || 0);
    } catch (error: any) {
      showToast(error.message || 'Failed to load reports', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseReport = async (reportId: string) => {
    if (!confirm('Mark this report as closed?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('reports')
        .update({
          status: 'closed',
          closed_by_admin_id: currentUser?.id,
          closed_at: new Date().toISOString(),
        })
        .eq('id', reportId);

      if (error) throw error;

      showToast('Report closed successfully', 'success');
      loadReports();
    } catch (error: any) {
      showToast(error.message || 'Failed to close report', 'error');
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase.from('reports').delete().eq('id', reportId);

      if (error) throw error;

      showToast('Report deleted successfully', 'success');
      loadReports();
    } catch (error: any) {
      showToast(error.message || 'Failed to delete report', 'error');
    }
  };

  const handleSuspendListing = async (listingId: string) => {
    if (!confirm('Suspend this listing? It will be hidden from public view.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('listings')
        .update({ status: 'suspended' })
        .eq('id', listingId);

      if (error) throw error;

      showToast('Listing suspended successfully', 'success');
      loadReports();
    } catch (error: any) {
      showToast(error.message || 'Failed to suspend listing', 'error');
    }
  };

  const handleReactivateListing = async (listingId: string) => {
    if (!confirm('Reactivate this listing? It will be visible to the public again.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('listings')
        .update({ status: 'approved' })
        .eq('id', listingId);

      if (error) throw error;

      showToast('Listing reactivated successfully', 'success');
      loadReports();
    } catch (error: any) {
      showToast(error.message || 'Failed to reactivate listing', 'error');
    }
  };

  const getReasonLabel = (reason: string) => {
    const labels: Record<string, string> = {
      spam: 'Spam',
      fraud: 'Fraud',
      inappropriate: 'Inappropriate Content',
      duplicate: 'Duplicate Listing',
      other: 'Other',
    };
    return labels[reason] || reason;
  };

  const getReasonColor = (reason: string) => {
    switch (reason) {
      case 'spam':
        return 'bg-yellow-100 text-yellow-800';
      case 'fraud':
        return 'bg-red-100 text-red-800';
      case 'inappropriate':
        return 'bg-orange-100 text-orange-800';
      case 'duplicate':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports Management</h1>
          <p className="text-gray-600 mt-1">Review and manage user reports</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <select
              value={statusFilter}
              onChange={e => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Reports</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>

            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span>Open: {reports.filter(r => r.status === 'open').length}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                <span>Closed: {reports.filter(r => r.status === 'closed').length}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-gray-600">Loading reports...</p>
              </div>
            </div>
          ) : reports.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Flag className="w-12 h-12 mx-auto mb-4 text-gray-400" />
              <p>No reports found</p>
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Listing
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reason
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Reporter
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {reports.map(report => (
                      <tr key={report.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">
                            {report.listing?.title || 'Deleted Listing'}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {report.listing_id.substring(0, 8)}...
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getReasonColor(report.reason)}`}>
                            {getReasonLabel(report.reason)}
                          </span>
                          {report.details && (
                            <div className="text-sm text-gray-600 mt-1 max-w-xs truncate">
                              {report.details}
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">{report.reporter?.full_name}</div>
                          <div className="text-sm text-gray-500">{report.reporter?.email}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">
                            {new Date(report.created_at).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            report.status === 'open'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {report.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            {report.listing && (
                              <>
                                <Link
                                  to={`/listing/${report.listing_id}`}
                                  className="text-gray-600 hover:text-gray-900"
                                  title="View Listing"
                                >
                                  <Eye className="w-4 h-4" />
                                </Link>
                                {report.listing.status === 'suspended' ? (
                                  <button
                                    onClick={() => handleReactivateListing(report.listing_id)}
                                    className="text-blue-600 hover:text-blue-900"
                                    title="Reactivate Listing"
                                  >
                                    <RotateCcw className="w-4 h-4" />
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => handleSuspendListing(report.listing_id)}
                                    className="text-orange-600 hover:text-orange-900"
                                    title="Suspend Listing"
                                  >
                                    <Ban className="w-4 h-4" />
                                  </button>
                                )}
                              </>
                            )}
                            {report.status === 'open' && (
                              <button
                                onClick={() => handleCloseReport(report.id)}
                                className="text-brand-gold-500 hover:text-brand-teal-700"
                                title="Close Report"
                              >
                                <CheckCircle className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteReport(report.id)}
                              className="text-red-600 hover:text-red-900"
                              title="Delete Report"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden divide-y divide-gray-200">
                {reports.map(report => (
                  <div key={report.id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">
                          {report.listing?.title || 'Deleted Listing'}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1">
                          Reported by: {report.reporter?.full_name}
                        </p>
                      </div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        report.status === 'open'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {report.status}
                      </span>
                    </div>
                    <div>
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getReasonColor(report.reason)}`}>
                        {getReasonLabel(report.reason)}
                      </span>
                      {report.details && (
                        <p className="text-sm text-gray-600 mt-2">{report.details}</p>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      Reported on {new Date(report.created_at).toLocaleDateString()}
                    </p>
                    <div className="flex flex-col gap-2 pt-2">
                      <div className="flex items-center gap-2">
                        {report.listing && (
                          <>
                            <Link
                              to={`/listing/${report.listing_id}`}
                              className="flex-1 text-center py-2 px-3 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
                            >
                              View Listing
                            </Link>
                            {report.listing.status === 'suspended' ? (
                              <button
                                onClick={() => handleReactivateListing(report.listing_id)}
                                className="flex-1 py-2 px-3 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100"
                              >
                                Reactivate
                              </button>
                            ) : (
                              <button
                                onClick={() => handleSuspendListing(report.listing_id)}
                                className="flex-1 py-2 px-3 bg-orange-50 text-orange-600 rounded-lg text-sm font-medium hover:bg-orange-100"
                              >
                                Suspend
                              </button>
                            )}
                          </>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {report.status === 'open' && (
                          <button
                            onClick={() => handleCloseReport(report.id)}
                            className="flex-1 py-2 px-3 bg-brand-teal-50 text-brand-gold-500 rounded-lg text-sm font-medium hover:bg-brand-teal-100"
                          >
                            Close Report
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteReport(report.id)}
                          className="flex-1 py-2 px-3 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                  <div className="text-sm text-gray-700">
                    Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount} reports
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <span className="text-sm text-gray-700">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
