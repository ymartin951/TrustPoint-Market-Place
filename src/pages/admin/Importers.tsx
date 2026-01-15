import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, ExternalLink, FileText, Download, Eye, User, Shield, MessageCircle, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { supabase } from '../../lib/supabase';
import { extractObjectKeyFromPath, getPublicDocumentUrl } from '../../lib/imageUpload';
import { openWhatsAppNotification, validatePhoneForNotification } from '../../lib/whatsappNotifications';

interface Application {
  id: string;
  user_id: string;
  business_name: string;
  phone: string;
  business_location: string;
  products_imported: string;
  country_of_import: string;
  id_type?: string;
  id_document_path?: string;
  face_photo_path?: string;
  verification_notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_note?: string;
  reviewed_at?: string;
  reviewed_by?: string;
  status_notified?: boolean;
  status_notified_at?: string;
  status_notification_channel?: string;
  created_at: string;
  applicant?: {
    id: string;
    full_name: string;
    email: string;
    phone: string;
  };
}

export function Importers() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [verificationNotes, setVerificationNotes] = useState('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewingImage, setViewingImage] = useState<string | null>(null);
  const [idDocumentUrl, setIdDocumentUrl] = useState<string | null>(null);
  const [facePhotoUrl, setFacePhotoUrl] = useState<string | null>(null);
  const [loadingDocuments, setLoadingDocuments] = useState(false);
  const [idDocumentError, setIdDocumentError] = useState<string | null>(null);
  const [facePhotoError, setFacePhotoError] = useState<string | null>(null);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);
  const [rejectWithNotify, setRejectWithNotify] = useState(false);

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('importer_applications')
        .select(`
          id,
          user_id,
          business_name,
          phone,
          business_location,
          products_imported,
          country_of_import,
          id_type,
          id_document_path,
          face_photo_path,
          verification_notes,
          status,
          admin_note,
          reviewed_at,
          reviewed_by,
          status_notified,
          status_notified_at,
          status_notification_channel,
          created_at,
          applicant:users!user_id(id, full_name, email, phone)
        `)
        .order('created_at', { ascending: false });

      if (filter !== 'all') {
        query = query.eq('status', filter);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching applications:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        console.error('Error details:', error.details);
        console.error('Error hint:', error.hint);
        throw error;
      }

      setApplications(data || []);
    } catch (err: any) {
      console.error('Error fetching applications:', err);
      console.error('Error details:', JSON.stringify(err, null, 2));

      const errorMessage = err.message || 'Failed to load applications';
      setError(errorMessage);
      showToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (application: Application) => {
    if (!confirm(`Approve ${application.business_name} as a verified importer?`)) {
      return;
    }

    try {
      setProcessing(true);

      const { error: appError } = await supabase
        .from('importer_applications')
        .update({
          status: 'approved',
          admin_note: adminNotes || null,
          verification_notes: verificationNotes || null,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id || null,
        })
        .eq('id', application.id);

      if (appError) throw appError;

      const { error: userError } = await supabase
        .from('users')
        .update({
          is_verified_importer: true,
          importer_status: 'approved',
          verified_importer_at: new Date().toISOString(),
        })
        .eq('id', application.user_id);

      if (userError) throw userError;

      showToast('Application approved successfully', 'success');
      setSelectedApp(null);
      setAdminNotes('');
      setVerificationNotes('');
      fetchApplications();
    } catch (err: any) {
      console.error('Error approving application:', err);
      showToast(err.message || 'Failed to approve application', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (application: Application) => {
    if (!confirm(`Reject ${application.business_name}'s application?`)) {
      return;
    }

    try {
      setProcessing(true);

      const { error: appError } = await supabase
        .from('importer_applications')
        .update({
          status: 'rejected',
          admin_note: adminNotes || null,
          verification_notes: verificationNotes || null,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id || null,
        })
        .eq('id', application.id);

      if (appError) throw appError;

      const { error: userError } = await supabase
        .from('users')
        .update({
          is_verified_importer: false,
          importer_status: 'rejected',
        })
        .eq('id', application.user_id);

      if (userError) throw userError;

      showToast('Application rejected', 'success');
      setSelectedApp(null);
      setAdminNotes('');
      setVerificationNotes('');
      fetchApplications();
    } catch (err: any) {
      console.error('Error rejecting application:', err);
      showToast(err.message || 'Failed to reject application', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const createInAppNotification = async (
    userId: string,
    title: string,
    message: string,
    relatedId: string
  ) => {
    const { error } = await supabase.from('notifications').insert({
      user_id: userId,
      title,
      message,
      type: 'importer_status',
      related_id: relatedId,
      is_read: false,
    });

    if (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  };

  const markApplicationNotified = async (
    applicationId: string,
    channel: 'whatsapp' | 'in_app'
  ) => {
    const { error } = await supabase
      .from('importer_applications')
      .update({
        status_notified: true,
        status_notified_at: new Date().toISOString(),
        status_notification_channel: channel,
      })
      .eq('id', applicationId);

    if (error) {
      console.error('Error marking as notified:', error);
      throw error;
    }
  };

  const handleApproveAndNotify = async (application: Application) => {
    if (!confirm(`Approve ${application.business_name} as a verified importer and notify applicant?`)) {
      return;
    }

    try {
      setProcessing(true);

      const { error: appError } = await supabase
        .from('importer_applications')
        .update({
          status: 'approved',
          admin_note: adminNotes || null,
          verification_notes: verificationNotes || null,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id || null,
        })
        .eq('id', application.id);

      if (appError) throw appError;

      const { error: userError } = await supabase
        .from('users')
        .update({
          is_verified_importer: true,
          importer_status: 'approved',
          verified_importer_at: new Date().toISOString(),
        })
        .eq('id', application.user_id);

      if (userError) throw userError;

      const applicantName = application.applicant?.full_name || 'there';
      const applicantPhone = application.applicant?.phone || application.phone;

      await createInAppNotification(
        application.user_id,
        'Importer Verification Approved',
        `Your Importer Verification has been APPROVED! You can now list items as a Verified Importer.${adminNotes ? `\n\nNote: ${adminNotes}` : ''}`,
        application.id
      );

      await markApplicationNotified(application.id, 'whatsapp');

      if (validatePhoneForNotification(applicantPhone)) {
        openWhatsAppNotification({
          applicantName,
          status: 'approved',
          adminNote: adminNotes || undefined,
          phone: applicantPhone,
        });
      } else {
        showToast('Approved! Note: Phone number missing or invalid for WhatsApp notification', 'warning');
      }

      showToast('Application approved and applicant notified', 'success');
      setSelectedApp(null);
      setAdminNotes('');
      setVerificationNotes('');
      fetchApplications();
    } catch (err: any) {
      console.error('Error approving and notifying:', err);
      showToast(err.message || 'Failed to approve application', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleRejectAndNotify = async (application: Application) => {
    if (!adminNotes.trim()) {
      showToast('Admin note is required for rejection', 'error');
      return;
    }

    setShowRejectConfirm(true);
    setRejectWithNotify(true);
  };

  const confirmReject = async () => {
    if (!selectedApp) return;

    try {
      setProcessing(true);
      setShowRejectConfirm(false);

      const { error: appError } = await supabase
        .from('importer_applications')
        .update({
          status: 'rejected',
          admin_note: adminNotes || null,
          verification_notes: verificationNotes || null,
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id || null,
        })
        .eq('id', selectedApp.id);

      if (appError) throw appError;

      const { error: userError } = await supabase
        .from('users')
        .update({
          is_verified_importer: false,
          importer_status: 'rejected',
        })
        .eq('id', selectedApp.user_id);

      if (userError) throw userError;

      const applicantName = selectedApp.applicant?.full_name || 'there';
      const applicantPhone = selectedApp.applicant?.phone || selectedApp.phone;

      if (rejectWithNotify) {
        await createInAppNotification(
          selectedApp.user_id,
          'Importer Verification Update',
          `Your Importer Verification was not approved at this time.\n\nReason: ${adminNotes}\n\nYou can continue selling as a regular seller, and you may re-apply anytime.`,
          selectedApp.id
        );

        await markApplicationNotified(selectedApp.id, 'whatsapp');

        if (validatePhoneForNotification(applicantPhone)) {
          openWhatsAppNotification({
            applicantName,
            status: 'rejected',
            adminNote: adminNotes,
            phone: applicantPhone,
          });
        } else {
          showToast('Rejected! Note: Phone number missing or invalid for WhatsApp notification', 'warning');
        }

        showToast('Application rejected and applicant notified', 'success');
      } else {
        showToast('Application rejected', 'success');
      }

      setSelectedApp(null);
      setAdminNotes('');
      setVerificationNotes('');
      setRejectWithNotify(false);
      fetchApplications();
    } catch (err: any) {
      console.error('Error rejecting application:', err);
      showToast(err.message || 'Failed to reject application', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const handleNotifyOnly = async (application: Application) => {
    if (application.status === 'pending') {
      showToast('Please approve or reject the application first', 'error');
      return;
    }

    try {
      setProcessing(true);

      const applicantName = application.applicant?.full_name || 'there';
      const applicantPhone = application.applicant?.phone || application.phone;
      const status = application.status;

      if (!validatePhoneForNotification(applicantPhone)) {
        showToast('Phone number missing or invalid for WhatsApp notification', 'error');
        return;
      }

      await createInAppNotification(
        application.user_id,
        status === 'approved' ? 'Importer Verification Approved' : 'Importer Verification Update',
        status === 'approved'
          ? `Your Importer Verification has been APPROVED! You can now list items as a Verified Importer.${application.admin_note ? `\n\nNote: ${application.admin_note}` : ''}`
          : `Your Importer Verification was not approved at this time.\n\nReason: ${application.admin_note || 'Application did not meet verification requirements.'}\n\nYou can continue selling as a regular seller, and you may re-apply anytime.`,
        application.id
      );

      await markApplicationNotified(application.id, 'whatsapp');

      openWhatsAppNotification({
        applicantName,
        status: status as 'approved' | 'rejected',
        adminNote: application.admin_note || undefined,
        phone: applicantPhone,
      });

      showToast('Applicant notified successfully', 'success');
      fetchApplications();
    } catch (err: any) {
      console.error('Error notifying applicant:', err);
      showToast(err.message || 'Failed to notify applicant', 'error');
    } finally {
      setProcessing(false);
    }
  };

  const loadDocumentUrls = async (application: Application) => {
    setLoadingDocuments(true);
    setIdDocumentUrl(null);
    setFacePhotoUrl(null);
    setIdDocumentError(null);
    setFacePhotoError(null);

    try {
      if (application.id_document_path) {
        try {
          const objectKey = extractObjectKeyFromPath(application.id_document_path);

          if (objectKey) {
            const url = getPublicDocumentUrl(objectKey);
            setIdDocumentUrl(url);
          } else {
            throw new Error('Unable to load document. File may be missing or inaccessible.');
          }
        } catch (err: any) {
          console.error('Failed to load ID document:', err);
          setIdDocumentError(err.message || 'Unable to load document. File may be missing or inaccessible.');
        }
      }

      if (application.face_photo_path) {
        try {
          const objectKey = extractObjectKeyFromPath(application.face_photo_path);

          if (objectKey) {
            const url = getPublicDocumentUrl(objectKey);
            setFacePhotoUrl(url);
          } else {
            throw new Error('Unable to load document. File may be missing or inaccessible.');
          }
        } catch (err: any) {
          console.error('Failed to load face photo:', err);
          setFacePhotoError(err.message || 'Unable to load document. File may be missing or inaccessible.');
        }
      }
    } finally {
      setLoadingDocuments(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
            <Clock className="h-4 w-4 mr-1" />
            Pending
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-brand-teal-100 text-brand-teal-700">
            <CheckCircle className="h-4 w-4 mr-1" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
            <XCircle className="h-4 w-4 mr-1" />
            Rejected
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Importer Verification</h1>
        <p className="text-gray-600">Review and manage importer verification applications</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-500">Loading applications...</div>
        </div>
      ) : error ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <div className="text-red-600 mb-4">
            <p className="font-semibold mb-2">Failed to load applications</p>
            <p className="text-sm text-gray-600">{error}</p>
          </div>
          <button
            onClick={fetchApplications}
            className="px-4 py-2 bg-brand-gold-500 text-white rounded-lg hover:bg-brand-gold-600 transition"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="mb-6 flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                filter === 'all'
                  ? 'bg-brand-gold-500 text-white'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              All ({applications.length})
            </button>
        <button
          onClick={() => setFilter('pending')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filter === 'pending'
              ? 'bg-yellow-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setFilter('approved')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filter === 'approved'
              ? 'bg-brand-gold-500 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Approved
        </button>
        <button
          onClick={() => setFilter('rejected')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            filter === 'rejected'
              ? 'bg-red-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Rejected
        </button>
          </div>

          {applications.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <p className="text-gray-500">
                {filter === 'all'
                  ? 'No importer verification applications yet.'
                  : `No ${filter} applications found.`}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow">
              {/* Mobile scroll hint */}
              <div className="block sm:hidden px-4 py-2 bg-brand-teal-50 border-b border-brand-teal-100">
                <p className="text-xs text-brand-teal-700 text-center">
                  Swipe left/right to see more
                </p>
              </div>

              {/* Horizontally scrollable container */}
              <div className="w-full overflow-x-auto overflow-y-visible overscroll-x-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
                <table className="min-w-max w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                        Business Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                        Applicant
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                        Submitted
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {applications.map((app) => (
                      <tr key={app.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{app.business_name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{app.applicant?.full_name || 'Unknown User'}</div>
                          <div className="text-sm text-gray-500">{app.applicant?.email || 'N/A'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(app.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(app.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={() => {
                              setSelectedApp(app);
                              loadDocumentUrls(app);
                            }}
                            className="text-brand-gold-500 hover:text-brand-teal-700 font-medium"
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
        </>
      )}

      {selectedApp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-lg max-w-3xl w-full my-4 max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
            <div className="p-4 sm:p-6">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <h2 className="text-xl sm:text-2xl font-bold">Application Details</h2>
                <button
                  onClick={() => {
                    setSelectedApp(null);
                    setAdminNotes('');
                    setVerificationNotes('');
                    setIdDocumentUrl(null);
                    setFacePhotoUrl(null);
                    setIdDocumentError(null);
                    setFacePhotoError(null);
                  }}
                  className="text-gray-400 hover:text-gray-600 p-2 -mr-2"
                  aria-label="Close"
                >
                  <XCircle className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
              </div>

              <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">Business Name</label>
                  <p className="text-sm sm:text-base text-gray-900 break-words">{selectedApp.business_name}</p>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">Applicant</label>
                  <p className="text-sm sm:text-base text-gray-900 break-words">{selectedApp.applicant?.full_name || 'Unknown User'}</p>
                  <p className="text-xs sm:text-sm text-gray-500 break-words">{selectedApp.applicant?.email || 'N/A'}</p>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">Phone</label>
                  <p className="text-sm sm:text-base text-gray-900 break-words">{selectedApp.phone}</p>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">Business Location</label>
                  <p className="text-sm sm:text-base text-gray-900 break-words">{selectedApp.business_location}</p>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">Products Imported</label>
                  <p className="text-sm sm:text-base text-gray-900 whitespace-pre-wrap break-words">{selectedApp.products_imported}</p>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">Country of Import</label>
                  <p className="text-sm sm:text-base text-gray-900 break-words">{selectedApp.country_of_import}</p>
                </div>

                {selectedApp.id_type && (
                  <div className="border-t border-gray-200 pt-3 sm:pt-4 mt-3 sm:mt-4">
                    <div className="flex items-center gap-2 mb-3 sm:mb-4">
                      <Shield className="h-4 w-4 sm:h-5 sm:w-5 text-brand-gold-500 flex-shrink-0" />
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900">Importer's Information</h3>
                    </div>

                    <div className="space-y-3 sm:space-y-4">
                      <div>
                        <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">ID Type</label>
                        <p className="text-sm sm:text-base text-gray-900">{selectedApp.id_type}</p>
                      </div>

                      {loadingDocuments && (
                        <div className="text-xs sm:text-sm text-gray-500 py-2">Loading documents...</div>
                      )}

                      {!selectedApp.id_document_path && !loadingDocuments && (
                        <div className="text-xs sm:text-sm text-gray-500">
                          <p className="font-medium">ID Document</p>
                          <p className="text-xs mt-1">No document uploaded</p>
                        </div>
                      )}

                      {selectedApp.id_document_path && (
                        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">ID Document</label>
                          {idDocumentUrl ? (
                            <div className="space-y-3">
                              {selectedApp.id_document_path.includes('.pdf') ? (
                                <div className="flex items-center gap-2 p-3 bg-white rounded border border-gray-200">
                                  <FileText className="h-6 w-6 sm:h-8 sm:w-8 text-gray-400 flex-shrink-0" />
                                  <span className="text-xs sm:text-sm text-gray-600">PDF Document</span>
                                </div>
                              ) : (
                                <img
                                  src={idDocumentUrl}
                                  alt="ID Document"
                                  className="w-full max-w-sm mx-auto rounded border border-gray-300 cursor-pointer hover:opacity-80 transition"
                                  onClick={() => setViewingImage(idDocumentUrl)}
                                />
                              )}
                              <div className="flex flex-wrap gap-2">
                                <a
                                  href={idDocumentUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1 px-3 py-2 text-xs sm:text-sm bg-white text-gray-700 rounded border border-gray-300 hover:bg-gray-50 transition"
                                >
                                  <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                                  <span>View</span>
                                </a>
                                <a
                                  href={idDocumentUrl}
                                  download
                                  className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1 px-3 py-2 text-xs sm:text-sm bg-white text-gray-700 rounded border border-gray-300 hover:bg-gray-50 transition"
                                >
                                  <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                                  <span>Download</span>
                                </a>
                              </div>
                            </div>
                          ) : !loadingDocuments && idDocumentError ? (
                            <div className="text-xs sm:text-sm text-red-600 p-3 bg-red-50 rounded">
                              <p className="font-medium">Failed to load ID document</p>
                              <p className="text-xs mt-1 break-words">Error: {idDocumentError}</p>
                            </div>
                          ) : !loadingDocuments ? (
                            <p className="text-xs sm:text-sm text-red-600">Unable to load document – invalid path or access denied</p>
                          ) : null}
                        </div>
                      )}

                      {!selectedApp.face_photo_path && !loadingDocuments && (
                        <div className="text-xs sm:text-sm text-gray-500">
                          <p className="font-medium">Face Photo</p>
                          <p className="text-xs mt-1">No photo uploaded</p>
                        </div>
                      )}

                      {selectedApp.face_photo_path && (
                        <div className="bg-gray-50 rounded-lg p-3 sm:p-4">
                          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">Face Photo</label>
                          {facePhotoUrl ? (
                            <div className="space-y-3">
                              <img
                                src={facePhotoUrl}
                                alt="Face Photo"
                                className="w-full max-w-sm mx-auto rounded border border-gray-300 cursor-pointer hover:opacity-80 transition"
                                onClick={() => setViewingImage(facePhotoUrl)}
                              />
                              <div className="flex flex-wrap gap-2">
                                <a
                                  href={facePhotoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1 px-3 py-2 text-xs sm:text-sm bg-white text-gray-700 rounded border border-gray-300 hover:bg-gray-50 transition"
                                >
                                  <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                                  <span>View</span>
                                </a>
                                <a
                                  href={facePhotoUrl}
                                  download
                                  className="flex-1 min-w-[120px] inline-flex items-center justify-center gap-1 px-3 py-2 text-xs sm:text-sm bg-white text-gray-700 rounded border border-gray-300 hover:bg-gray-50 transition"
                                >
                                  <Download className="h-3 w-3 sm:h-4 sm:w-4" />
                                  <span>Download</span>
                                </a>
                              </div>
                            </div>
                          ) : !loadingDocuments && facePhotoError ? (
                            <div className="text-xs sm:text-sm text-red-600 p-3 bg-red-50 rounded">
                              <p className="font-medium">Failed to load face photo</p>
                              <p className="text-xs mt-1 break-words">Error: {facePhotoError}</p>
                            </div>
                          ) : !loadingDocuments ? (
                            <p className="text-xs sm:text-sm text-red-600">Unable to load document – invalid path or access denied</p>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-200 pt-3 sm:pt-4 mt-3 sm:mt-4">
                  <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3">Review Information</h3>
                  <div className="space-y-2 sm:space-y-3">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">Status</label>
                      <div className="mt-1">{getStatusBadge(selectedApp.status)}</div>
                    </div>

                    {selectedApp.status !== 'pending' && (
                      <>
                        <div>
                          <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">Reviewed At</label>
                          <p className="text-sm sm:text-base text-gray-900">
                            {selectedApp.reviewed_at
                              ? new Date(selectedApp.reviewed_at).toLocaleString()
                              : 'N/A'}
                          </p>
                        </div>
                        {selectedApp.admin_note && (
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">Admin Note</label>
                            <p className="text-sm sm:text-base text-gray-900 whitespace-pre-wrap break-words">{selectedApp.admin_note}</p>
                          </div>
                        )}
                        {selectedApp.verification_notes && (
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-gray-500 mb-1">Verification Notes</label>
                            <p className="text-sm sm:text-base text-gray-900 whitespace-pre-wrap break-words">{selectedApp.verification_notes}</p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              {selectedApp.status === 'pending' && (
                <>
                  <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                        Verification Notes
                      </label>
                      <textarea
                        value={verificationNotes}
                        onChange={(e) => setVerificationNotes(e.target.value)}
                        placeholder="Add notes about ID verification and document review (optional)"
                        rows={3}
                        className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">Notes about identity verification and document authenticity</p>
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                        Admin Note {selectedApp.status === 'pending' && <span className="text-red-500">(Required for rejection)</span>}
                      </label>
                      <textarea
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="Add notes about this application (required if rejecting)"
                        rows={3}
                        className="w-full px-3 sm:px-4 py-2 text-sm sm:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">General notes about the application (shown to applicant if rejected)</p>
                    </div>
                  </div>

                  <div className="space-y-2 sm:space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                      <button
                        onClick={() => handleApproveAndNotify(selectedApp)}
                        disabled={processing}
                        className="flex-1 bg-brand-gold-500 text-white py-3 sm:py-3 px-4 rounded-lg text-sm sm:text-base font-medium hover:bg-brand-gold-600 transition disabled:bg-gray-400 flex items-center justify-center gap-2 min-h-[44px]"
                      >
                        <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                        <span>Approve & Notify</span>
                      </button>
                      <button
                        onClick={() => handleRejectAndNotify(selectedApp)}
                        disabled={processing || !adminNotes.trim()}
                        className="flex-1 bg-red-600 text-white py-3 sm:py-3 px-4 rounded-lg text-sm sm:text-base font-medium hover:bg-red-700 transition disabled:bg-gray-400 flex items-center justify-center gap-2 min-h-[44px]"
                      >
                        <XCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                        <span>Reject & Notify</span>
                      </button>
                    </div>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-center">
                      <button
                        onClick={() => handleApprove(selectedApp)}
                        disabled={processing}
                        className="text-xs sm:text-sm text-gray-600 hover:text-gray-800 underline disabled:text-gray-400 py-2 min-h-[44px]"
                      >
                        Approve without notification
                      </button>
                      <span className="hidden sm:inline text-gray-300">|</span>
                      <button
                        onClick={() => handleReject(selectedApp)}
                        disabled={processing || !adminNotes.trim()}
                        className="text-xs sm:text-sm text-gray-600 hover:text-gray-800 underline disabled:text-gray-400 py-2 min-h-[44px]"
                      >
                        Reject without notification
                      </button>
                    </div>
                  </div>
                </>
              )}

              {selectedApp.status !== 'pending' && (
                <div className="border-t border-gray-200 pt-6 mt-6">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-2">
                      <MessageCircle className="h-5 w-5 mr-2 text-brand-gold-500" />
                      Notify Applicant
                    </h3>
                    <p className="text-sm text-gray-600">
                      Send status update to applicant via WhatsApp and in-app notification
                    </p>
                  </div>

                  {selectedApp.status_notified && selectedApp.status_notified_at && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                      <p className="text-sm text-blue-800">
                        <strong>Already Notified:</strong> {new Date(selectedApp.status_notified_at).toLocaleString()}
                        {selectedApp.status_notification_channel && ` via ${selectedApp.status_notification_channel}`}
                      </p>
                    </div>
                  )}

                  {(() => {
                    const applicantPhone = selectedApp.applicant?.phone || selectedApp.phone;
                    const hasValidPhone = validatePhoneForNotification(applicantPhone);

                    if (!hasValidPhone) {
                      return (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                          <p className="text-sm text-yellow-800 flex items-center">
                            <Phone className="h-4 w-4 mr-2" />
                            <strong>Phone number missing or invalid</strong> – Cannot send WhatsApp notification
                          </p>
                        </div>
                      );
                    }

                    return null;
                  })()}

                  <button
                    onClick={() => handleNotifyOnly(selectedApp)}
                    disabled={processing || !validatePhoneForNotification(selectedApp.applicant?.phone || selectedApp.phone)}
                    className="w-full bg-brand-gold-500 text-white py-3 rounded-lg font-medium hover:bg-brand-gold-600 transition disabled:bg-gray-400 flex items-center justify-center"
                  >
                    <MessageCircle className="h-5 w-5 mr-2" />
                    Send Notification
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {viewingImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center p-4 z-50"
          onClick={() => setViewingImage(null)}
        >
          <div className="relative max-w-5xl max-h-[90vh]">
            <button
              onClick={() => setViewingImage(null)}
              className="absolute top-4 right-4 text-white bg-black bg-opacity-50 rounded-full p-2 hover:bg-opacity-75 transition"
            >
              <XCircle className="h-6 w-6" />
            </button>
            <img
              src={viewingImage}
              alt="Full size preview"
              className="max-w-full max-h-[90vh] object-contain rounded"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}

      {showRejectConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Confirm Rejection</h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to reject <strong>{selectedApp?.business_name}</strong>'s importer application and notify the applicant?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowRejectConfirm(false);
                  setRejectWithNotify(false);
                }}
                disabled={processing}
                className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg font-medium hover:bg-gray-300 transition disabled:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={confirmReject}
                disabled={processing}
                className="flex-1 bg-red-600 text-white py-2 rounded-lg font-medium hover:bg-red-700 transition disabled:bg-gray-400"
              >
                {processing ? 'Processing...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
