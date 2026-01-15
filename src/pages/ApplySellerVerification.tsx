import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Upload, AlertCircle, CheckCircle, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useToast } from '../context/ToastContext';

interface SellerVerificationApplication {
  id: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_note?: string;
  created_at: string;
}

export function ApplySellerVerification() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [existingApplication, setExistingApplication] = useState<SellerVerificationApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    idType: 'National ID'
  });

  const [idDocument, setIdDocument] = useState<File | null>(null);
  const [facePhoto, setFacePhoto] = useState<File | null>(null);
  const [idDocumentPreview, setIdDocumentPreview] = useState<string | null>(null);
  const [facePhotoPreview, setFacePhotoPreview] = useState<string | null>(null);

  const idTypes = [
    'National ID',
    'Student ID',
    'NHIS',
    'Passport',
    'Driver\'s License'
  ];

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.importer_status && user.importer_status !== 'none') {
      showToast('Importer verification already covers identity verification.', 'info');
      navigate('/my-listings');
      return;
    }

    checkExistingApplication();
  }, [user, navigate]);

  const checkExistingApplication = async () => {
    try {
      const { data, error } = await supabase
        .from('seller_verification_applications')
        .select('id, status, admin_note, created_at')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      setExistingApplication(data);
    } catch (error) {
      console.error('Error checking application:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'id' | 'face') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      showToast('File size must be less than 10MB', 'error');
      return;
    }

    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      showToast('File must be an image (JPEG, PNG) or PDF', 'error');
      return;
    }

    if (type === 'id') {
      setIdDocument(file);
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setIdDocumentPreview(reader.result as string);
        reader.readAsDataURL(file);
      } else {
        setIdDocumentPreview(null);
      }
    } else {
      setFacePhoto(file);
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => setFacePhotoPreview(reader.result as string);
        reader.readAsDataURL(file);
      } else {
        setFacePhotoPreview(null);
      }
    }
  };

  const uploadFile = async (file: File, type: 'id' | 'face'): Promise<string> => {
    const timestamp = Date.now();
    const fileExt = file.name.split('.').pop();
    const fileName = `${user?.id}/${type}-document-${timestamp}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('seller-verification-docs')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    return fileName;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || !formData.phone || !idDocument || !facePhoto) {
      showToast('Please fill all required fields and upload documents', 'error');
      return;
    }

    setSubmitting(true);

    try {
      const { data: existingPending } = await supabase
        .from('seller_verification_applications')
        .select('id')
        .eq('user_id', user?.id)
        .eq('status', 'pending')
        .maybeSingle();

      if (existingPending) {
        showToast('You already have a verification application under review.', 'error');
        navigate('/my-listings');
        return;
      }

      const idDocumentPath = await uploadFile(idDocument, 'id');
      const facePhotoPath = await uploadFile(facePhoto, 'face');

      const { error: insertError } = await supabase
        .from('seller_verification_applications')
        .insert({
          user_id: user?.id,
          full_name: formData.fullName,
          phone: formData.phone,
          id_type: formData.idType,
          id_document_path: idDocumentPath,
          face_photo_path: facePhotoPath,
          status: 'pending'
        });

      if (insertError) {
        if (insertError.code === '23505') {
          showToast('You already have a pending verification application.', 'error');
          navigate('/my-listings');
          return;
        }
        throw insertError;
      }

      const { error: updateUserError } = await supabase
        .from('users')
        .update({
          seller_verification_status: 'pending'
        })
        .eq('id', user?.id);

      if (updateUserError) {
        console.error('Failed to update user status:', updateUserError);
      }

      await refreshUser();

      showToast('Verification application submitted successfully! Your application is under review.', 'success');
      navigate('/my-listings');
    } catch (error: any) {
      console.error('Error submitting application:', error);
      showToast(error.message || 'Failed to submit application', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-gold-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (existingApplication && existingApplication.status === 'pending') {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="text-center">
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="h-8 w-8 text-yellow-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Application Under Review
              </h1>
              <p className="text-gray-600 mb-6">
                Your seller verification application is currently being reviewed by our team.
                We'll notify you once the review is complete.
              </p>
              <button
                onClick={() => navigate('/my-listings')}
                className="bg-brand-gold-500 text-white px-6 py-2 rounded-lg hover:bg-brand-gold-600 transition"
              >
                Back to My Listings
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (existingApplication && existingApplication.status === 'approved') {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="text-center">
              <div className="bg-brand-teal-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-brand-gold-500" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                You're Already Verified!
              </h1>
              <p className="text-gray-600 mb-6">
                Your seller identity has been verified. Your listings now display a "Verified Seller" badge.
              </p>
              <button
                onClick={() => navigate('/my-listings')}
                className="bg-brand-gold-500 text-white px-6 py-2 rounded-lg hover:bg-brand-gold-600 transition"
              >
                Back to My Listings
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="text-center mb-8">
            <div className="bg-brand-teal-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldCheck className="h-8 w-8 text-brand-gold-500" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Apply for Seller Verification
            </h1>
            <p className="text-gray-600">
              Verify your identity to build trust with buyers and stand out on TrustPoint GH
            </p>
          </div>

          {existingApplication && existingApplication.status === 'rejected' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900 mb-1">Previous Application Rejected</h3>
                  {existingApplication.admin_note && (
                    <p className="text-sm text-red-700">{existingApplication.admin_note}</p>
                  )}
                  <p className="text-sm text-red-600 mt-2">You can re-apply below with updated information.</p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-blue-900 mb-2">What is Seller Verification?</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Identity-based verification to build buyer trust</li>
              <li>• Your ID and face photo are used only to confirm your identity</li>
              <li>• Completely optional — not required to sell</li>
              <li>• Get a "Verified Seller" badge on your listings</li>
            </ul>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-gold-500 focus:border-transparent"
                placeholder="As shown on your ID"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-gold-500 focus:border-transparent"
                placeholder="+233 542 224 630"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ID Type <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.idType}
                onChange={(e) => setFormData({ ...formData, idType: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-gold-500 focus:border-transparent"
                required
              >
                {idTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Government ID Document <span className="text-red-500">*</span>
              </label>
              <p className="text-sm text-gray-500 mb-2">
                Upload a clear photo or scan of your ID (front and back if applicable)
              </p>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-brand-gold-500 transition">
                <input
                  type="file"
                  id="id-document"
                  onChange={(e) => handleFileChange(e, 'id')}
                  accept="image/jpeg,image/png,image/jpg,application/pdf"
                  className="hidden"
                  required
                />
                <label htmlFor="id-document" className="cursor-pointer">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    {idDocument ? idDocument.name : 'Click to upload ID document'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">JPG, PNG, or PDF (max 10MB)</p>
                </label>
                {idDocumentPreview && (
                  <div className="mt-4 relative inline-block">
                    <img src={idDocumentPreview} alt="ID preview" className="h-32 rounded-lg" />
                    <button
                      type="button"
                      onClick={() => {
                        setIdDocument(null);
                        setIdDocumentPreview(null);
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Face Photo <span className="text-red-500">*</span>
              </label>
              <p className="text-sm text-gray-500 mb-2">
                Upload a clear, passport-style photo of your face (full face visible, no sunglasses)
              </p>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-brand-gold-500 transition">
                <input
                  type="file"
                  id="face-photo"
                  onChange={(e) => handleFileChange(e, 'face')}
                  accept="image/jpeg,image/png,image/jpg"
                  className="hidden"
                  required
                />
                <label htmlFor="face-photo" className="cursor-pointer">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">
                    {facePhoto ? facePhoto.name : 'Click to upload face photo'}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">JPG or PNG (max 10MB)</p>
                </label>
                {facePhotoPreview && (
                  <div className="mt-4 relative inline-block">
                    <img src={facePhotoPreview} alt="Face preview" className="h-32 rounded-lg" />
                    <button
                      type="button"
                      onClick={() => {
                        setFacePhoto(null);
                        setFacePhotoPreview(null);
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-semibold text-gray-900 mb-2 text-sm">Privacy & Security</h3>
              <p className="text-xs text-gray-600">
                Your documents are encrypted and stored securely. They are only visible to you and
                TrustPoint GH administrators for verification purposes. We never share your personal
                information with third parties.
              </p>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate('/my-listings')}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-brand-gold-500 text-white px-6 py-3 rounded-lg hover:bg-brand-gold-600 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
