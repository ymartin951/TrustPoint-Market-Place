import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, Eye, FileText, User } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { AdminLayout } from '../../components/AdminLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface SellerVerificationApplication {
  id: string;
  user_id: string;
  full_name: string;
  phone: string;
  id_type: string;
  id_document_path: string;
  face_photo_path: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_note?: string;
  created_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  user?: {
    id: string;
    email: string;
    full_name?: string;
  };
}

export function SellerVerifications() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [applications, setApplications] = useState<SellerVerificationApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState<SellerVerificationApplication | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [adminNote, setAdminNote] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [idDocumentUrl, setIdDocumentUrl] = useState<string | null>(null);
  const [facePhotoUrl, setFacePhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications();
  }, [filterStatus]);

  useEffect(() => {
    if (selectedApplication) {
      loadDocumentUrls();
    }
  }, [selectedApplication]);

  const loadDocumentUrls = async () => {
    if (!selectedApplication) return;

    try {
      const { data: idData } = await supabase.storage
        .from('seller-verification-docs')
        .createSignedUrl(selectedApplication.id_document_path, 3600);

      const { data: faceData } = await supabase.storage
        .from('seller-verification-docs')
        .createSignedUrl(selectedApplication.face_photo_path, 3600);

      setIdDocumentUrl(idData?.signedUrl || null);
      setFacePhotoUrl(faceData?.signedUrl || null);
    } catch (error) {
      console.error('Error loading document URLs:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);

      // Try with explicit foreign key hint first
      let query = supabase
        .from('seller_verification_applications')
        .select(`
          *,
          user:users!seller_verification_applications_user_id_fkey(id, email, full_name)
        `)
        .order('created_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Seller verification fetch error:', error);
        console.error('Error details:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code
        });

        // Fallback: Try fetching without join, then manually fetch users
        console.log('Trying fallback approach without join...');

        let fallbackQuery = supabase
          .from('seller_verification_applications')
          .select('*')
          .order('created_at', { ascending: false });

        if (filterStatus !== 'all') {
          fallbackQuery = fallbackQuery.eq('status', filterStatus);
        }

        const { data: appsData, error: appsError } = await fallbackQuery;

        if (appsError) {
          console.error('Fallback fetch also failed:', appsError);
          throw appsError;
        }

        // Manually fetch user data for each application
        const userIds = [...new Set(appsData?.map(app => app.user_id) || [])];
        const { data: usersData } = await supabase
          .from('users')
          .select('id, email, full_name')
          .in('id', userIds);

        const usersMap = new Map(usersData?.map(u => [u.id, u]) || []);

        const enrichedData = appsData?.map(app => ({
          ...app,
          user: usersMap.get(app.user_id)
        })) || [];

        setApplications(enrichedData);
        return;
      }

      setApplications(data || []);
    } catch (error: any) {
      console.error('Error fetching applications:', error);
      showToast(`Failed to load applications: ${error.message || 'Unknown error'}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleViewApplication = (application: SellerVerificationApplication) => {
    setSelectedApplication(application);
    setAdminNote(application.admin_note || '');
    setShowModal(true);
  };

  const handleApprove = async () => {
    if (!selectedApplication) return;

    setActionLoading(true);

    try {
      const { error: updateAppError } = await supabase
        .from('seller_verification_applications')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id,
          admin_note: adminNote
        })
        .eq('id', selectedApplication.id);

      if (updateAppError) throw updateAppError;

      const { error: updateUserError } = await supabase
        .from('users')
        .update({
          is_verified_seller: true,
          seller_verification_status: 'approved',
          seller_verified_at: new Date().toISOString()
        })
        .eq('id', selectedApplication.user_id);

      if (updateUserError) throw updateUserError;

      showToast('Seller verification approved successfully', 'success');
      setShowModal(false);
      fetchApplications();
    } catch (error: any) {
      console.error('Error approving application:', error);
      showToast(error.message || 'Failed to approve application', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedApplication) return;

    if (!adminNote.trim()) {
      showToast('Please provide a reason for rejection', 'error');
      return;
    }

    setActionLoading(true);

    try {
      const { error: updateAppError } = await supabase
        .from('seller_verification_applications')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id,
          admin_note: adminNote
        })
        .eq('id', selectedApplication.id);

      if (updateAppError) throw updateAppError;

      const { error: updateUserError } = await supabase
        .from('users')
        .update({
          is_verified_seller: false,
          seller_verification_status: 'rejected'
        })
        .eq('id', selectedApplication.user_id);

      if (updateUserError) throw updateUserError;

      showToast('Seller verification rejected', 'success');
      setShowModal(false);
      fetchApplications();
    } catch (error: any) {
      console.error('Error rejecting application:', error);
      showToast(error.message || 'Failed to reject application', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Seller Verifications</h1>
        <p className="text-gray-600">Review and approve seller identity verification applications</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm mb-6">
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterStatus === 'all'
                  ? 'bg-brand-gold-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterStatus('pending')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterStatus === 'pending'
                  ? 'bg-yellow-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Pending
            </button>
            <button
              onClick={() => setFilterStatus('approved')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterStatus === 'approved'
                  ? 'bg-brand-gold-500 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Approved
            </button>
            <button
              onClick={() => setFilterStatus('rejected')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filterStatus === 'rejected'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Rejected
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-gold-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading applications...</p>
          </div>
        ) : applications.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500">
              {filterStatus === 'all'
                ? 'No seller verification applications yet'
                : `No ${filterStatus} applications found`}
            </p>
          </div>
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
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">
                      Applicant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">
                      ID Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">
                      Applied
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {applications.map((application) => (
                  <tr key={application.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{application.full_name}</p>
                        <p className="text-sm text-gray-500">{application.user?.email}</p>
                        <p className="text-sm text-gray-500">{application.phone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {application.id_type}
                    </td>
                    <td className="px-6 py-4">
                      {application.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                          <Clock className="h-4 w-4" />
                          Pending
                        </span>
                      )}
                      {application.status === 'approved' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-brand-teal-100 text-brand-teal-700">
                          <CheckCircle className="h-4 w-4" />
                          Approved
                        </span>
                      )}
                      {application.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                          <XCircle className="h-4 w-4" />
                          Rejected
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(application.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleViewApplication(application)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-brand-gold-500 text-white rounded-lg hover:bg-brand-gold-600 transition text-sm font-medium"
                      >
                        <Eye className="h-4 w-4" />
                        Review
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

      {showModal && selectedApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black bg-opacity-50 overflow-y-auto">
          <div className="bg-white rounded-lg sm:rounded-2xl shadow-2xl max-w-4xl w-full my-4 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6 border-b border-gray-200">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Review Seller Verification</h2>
              <p className="text-sm sm:text-base text-gray-600 mt-1 break-words">
                Application from {selectedApplication.full_name}
              </p>
            </div>

            <div className="p-4 sm:p-6 space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <User className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                    <span>Applicant Information</span>
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex flex-wrap">
                      <span className="text-gray-600 min-w-[80px]">Full Name:</span>
                      <span className="ml-2 font-medium break-words flex-1">{selectedApplication.full_name}</span>
                    </div>
                    <div className="flex flex-wrap">
                      <span className="text-gray-600 min-w-[80px]">Email:</span>
                      <span className="ml-2 font-medium break-words flex-1">{selectedApplication.user?.email}</span>
                    </div>
                    <div className="flex flex-wrap">
                      <span className="text-gray-600 min-w-[80px]">Phone:</span>
                      <span className="ml-2 font-medium break-words flex-1">{selectedApplication.phone}</span>
                    </div>
                    <div className="flex flex-wrap">
                      <span className="text-gray-600 min-w-[80px]">ID Type:</span>
                      <span className="ml-2 font-medium">{selectedApplication.id_type}</span>
                    </div>
                    <div className="flex flex-wrap">
                      <span className="text-gray-600 min-w-[80px]">Applied:</span>
                      <span className="ml-2 font-medium break-words flex-1">
                        {new Date(selectedApplication.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3">Review Information</h3>
                  <div className="space-y-2">
                    <div>
                      <span className="block text-xs sm:text-sm text-gray-600 mb-1">Current Status:</span>
                      {selectedApplication.status === 'pending' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-yellow-100 text-yellow-800">
                          <Clock className="h-3 w-3 sm:h-4 sm:w-4" />
                          Pending Review
                        </span>
                      )}
                      {selectedApplication.status === 'approved' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-brand-teal-100 text-brand-teal-700">
                          <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                          Approved
                        </span>
                      )}
                      {selectedApplication.status === 'rejected' && (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs sm:text-sm font-medium bg-red-100 text-red-800">
                          <XCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                          Rejected
                        </span>
                      )}
                    </div>
                    {selectedApplication.status !== 'pending' && selectedApplication.reviewed_at && (
                      <div>
                        <span className="block text-xs sm:text-sm text-gray-600 mb-1">Reviewed:</span>
                        <span className="text-xs sm:text-sm font-medium break-words">
                          {new Date(selectedApplication.reviewed_at).toLocaleString()}
                        </span>
                      </div>
                    )}
                    {selectedApplication.admin_note && (
                      <div>
                        <span className="block text-xs sm:text-sm text-gray-600 mb-1">Admin Note:</span>
                        <p className="text-xs sm:text-sm text-gray-900 whitespace-pre-wrap break-words bg-gray-50 p-2 rounded">
                          {selectedApplication.admin_note}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                  <span>Verification Documents</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  <div className="border border-gray-200 rounded-lg p-3 sm:p-4">
                    <h4 className="text-sm sm:text-base font-medium text-gray-900 mb-2">ID Document</h4>
                    {idDocumentUrl ? (
                      selectedApplication.id_document_path.endsWith('.pdf') ? (
                        <a
                          href={idDocumentUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-brand-gold-500 hover:text-brand-teal-700 font-medium text-sm py-2"
                        >
                          <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
                          <span>View PDF Document</span>
                        </a>
                      ) : (
                        <img
                          src={idDocumentUrl}
                          alt="ID Document"
                          className="w-full rounded-lg border border-gray-300"
                        />
                      )
                    ) : (
                      <p className="text-xs sm:text-sm text-gray-500">Loading...</p>
                    )}
                  </div>

                  <div className="border border-gray-200 rounded-lg p-3 sm:p-4">
                    <h4 className="text-sm sm:text-base font-medium text-gray-900 mb-2">Face Photo</h4>
                    {facePhotoUrl ? (
                      <img
                        src={facePhotoUrl}
                        alt="Face Photo"
                        className="w-full rounded-lg border border-gray-300"
                      />
                    ) : (
                      <p className="text-xs sm:text-sm text-gray-500">Loading...</p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                  Admin Note {selectedApplication.status === 'pending' && <span className="text-red-500">(Required for rejection)</span>}
                </label>
                <textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  rows={4}
                  className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-gold-500 focus:border-transparent"
                  placeholder="Add a note about this verification..."
                  disabled={selectedApplication.status !== 'pending'}
                />
              </div>

              {selectedApplication.status === 'pending' && (
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                  <button
                    onClick={handleApprove}
                    disabled={actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 bg-brand-gold-500 text-white px-4 sm:px-6 py-3 rounded-lg hover:bg-brand-gold-600 transition text-sm sm:text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
                  >
                    <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span>Approve Verification</span>
                  </button>
                  <button
                    onClick={handleReject}
                    disabled={actionLoading}
                    className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white px-4 sm:px-6 py-3 rounded-lg hover:bg-red-700 transition text-sm sm:text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
                  >
                    <XCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span>Reject Verification</span>
                  </button>
                </div>
              )}

              <div className="flex justify-center sm:justify-end pt-2">
                <button
                  onClick={() => {
                    setShowModal(false);
                    setSelectedApplication(null);
                    setAdminNote('');
                    setIdDocumentUrl(null);
                    setFacePhotoUrl(null);
                  }}
                  className="w-full sm:w-auto px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm sm:text-base font-medium min-h-[44px]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
