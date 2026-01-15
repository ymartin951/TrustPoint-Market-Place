import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle, FileText, ArrowLeft, Upload, Shield } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { uploadVerificationDocument, validateDocumentFile, createDocumentPreview } from '../lib/imageUpload';

interface FormErrors {
  [key: string]: string;
}

export function ApplyImporter() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    business_name: '',
    phone: '',
    business_location: '',
    products_imported: '',
    country_of_import: '',
    id_type: '',
  });
  const [idDocument, setIdDocument] = useState<File | null>(null);
  const [idDocumentPreview, setIdDocumentPreview] = useState<string | null>(null);
  const [facePhoto, setFacePhoto] = useState<File | null>(null);
  const [facePhotoPreview, setFacePhotoPreview] = useState<string | null>(null);
  const [privacyConfirmed, setPrivacyConfirmed] = useState(false);
  const [uploadingIdDoc, setUploadingIdDoc] = useState(false);
  const [uploadingFacePhoto, setUploadingFacePhoto] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userStatus, setUserStatus] = useState<string | null>(null);
  const [existingApplication, setExistingApplication] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const ID_TYPES = [
    'National ID',
    'Student ID',
    'National Health Insurance',
    'Passport',
    "Driver's License"
  ];

  useEffect(() => {
    if (user) {
      checkExistingApplication();
    }
  }, [user]);

  const checkExistingApplication = async () => {
    if (!user) return;

    try {
      setLoading(true);

      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('importer_status')
        .eq('id', user.id)
        .single();

      if (userError) throw userError;

      setUserStatus(userData.importer_status);

      if (userData.importer_status === 'pending') {
        const { data: appData, error: appError } = await supabase
          .from('importer_applications')
          .select('*')
          .eq('user_id', user.id)
          .eq('status', 'pending')
          .single();

        if (!appError && appData) {
          setExistingApplication(appData);
        }
      } else if (userData.importer_status === 'rejected') {
        const { data: appData, error: appError } = await supabase
          .from('importer_applications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)
          .single();

        if (!appError && appData) {
          setExistingApplication(appData);
        }
      }
    } catch (err) {
      console.error('Error checking application status:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleIdDocumentChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateDocumentFile(file);
    if (validationError) {
      setErrors({ ...errors, id_document: validationError });
      return;
    }

    setIdDocument(file);
    setErrors({ ...errors, id_document: '' });

    try {
      const preview = await createDocumentPreview(file);
      setIdDocumentPreview(preview);
    } catch (err) {
      console.error('Error creating preview:', err);
    }
  };

  const handleFacePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === 'application/pdf') {
      setErrors({ ...errors, face_photo: 'Face photo must be an image (JPG, PNG, or WebP)' });
      return;
    }

    const validationError = validateDocumentFile(file);
    if (validationError) {
      setErrors({ ...errors, face_photo: validationError });
      return;
    }

    setFacePhoto(file);
    setErrors({ ...errors, face_photo: '' });

    try {
      const preview = await createDocumentPreview(file);
      setFacePhotoPreview(preview);
    } catch (err) {
      console.error('Error creating preview:', err);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.business_name.trim()) newErrors.business_name = 'Business name is required';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.business_location.trim()) newErrors.business_location = 'Business location is required';
    if (!formData.products_imported.trim()) newErrors.products_imported = 'Please describe the products you import';
    if (!formData.country_of_import.trim()) newErrors.country_of_import = 'Country of import is required';
    if (!formData.id_type) newErrors.id_type = 'Please select an ID type';
    if (!idDocument) newErrors.id_document = 'Please upload your ID document';
    if (!facePhoto) newErrors.face_photo = 'Please upload a passport-sized face photo';
    if (!privacyConfirmed) newErrors.privacy = 'You must confirm that the documents are yours and accurate';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    if (!user) {
      setErrors({ ...errors, submit: 'You must be logged in to apply' });
      return;
    }

    setIsSubmitting(true);

    try {
      setUploadingIdDoc(true);
      const idDocPath = await uploadVerificationDocument(idDocument!, user.id, 'id_document');
      setUploadingIdDoc(false);

      setUploadingFacePhoto(true);
      const facePhotoPath = await uploadVerificationDocument(facePhoto!, user.id, 'face_photo');
      setUploadingFacePhoto(false);

      const { error: appError } = await supabase
        .from('importer_applications')
        .insert([{
          user_id: user.id,
          business_name: formData.business_name,
          phone: formData.phone,
          business_location: formData.business_location,
          products_imported: formData.products_imported,
          country_of_import: formData.country_of_import,
          id_type: formData.id_type,
          id_document_path: idDocPath,
          face_photo_path: facePhotoPath,
          description: formData.products_imported,
          status: 'pending',
        }]);

      if (appError) throw appError;

      const { error: userError } = await supabase
        .from('users')
        .update({ importer_status: 'pending' })
        .eq('id', user.id);

      if (userError) throw userError;

      navigate('/my-listings', {
        state: { message: 'Your importer application has been submitted successfully. We will review it shortly.' }
      });
    } catch (err: any) {
      console.error('Error submitting application:', err);
      if (err.message?.includes('unique')) {
        setErrors({ ...errors, submit: 'You already have a pending application. Please wait for it to be reviewed.' });
      } else {
        setErrors({ ...errors, submit: err.message || 'Failed to submit application' });
      }
    } finally {
      setIsSubmitting(false);
      setUploadingIdDoc(false);
      setUploadingFacePhoto(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-gray-600">Please log in to apply as an importer.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (userStatus === 'approved') {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center">
              <CheckCircle className="h-16 w-16 text-brand-gold-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Already a Verified Importer</h1>
              <p className="text-gray-600 mb-6">
                You are already a verified importer on TrustPoint GH. Your badge is visible on all your listings.
              </p>
              <button
                onClick={() => navigate('/my-listings')}
                className="bg-brand-gold-500 text-white px-6 py-2 rounded-lg hover:bg-brand-gold-600"
              >
                Go to My Listings
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (userStatus === 'pending' && existingApplication) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="text-center mb-6">
              <FileText className="h-16 w-16 text-blue-600 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Application Under Review</h1>
              <p className="text-gray-600">
                Your importer application is currently being reviewed by our team. We will notify you once a decision has been made.
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 space-y-3">
              <h2 className="font-semibold text-gray-900 mb-3">Application Details</h2>
              <div>
                <span className="text-sm text-gray-600">Business Name:</span>
                <p className="font-medium text-gray-900">{existingApplication.business_name}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Phone:</span>
                <p className="font-medium text-gray-900">{existingApplication.phone}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Location:</span>
                <p className="font-medium text-gray-900">{existingApplication.business_location}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Products Imported:</span>
                <p className="font-medium text-gray-900">{existingApplication.products_imported}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Country of Import:</span>
                <p className="font-medium text-gray-900">{existingApplication.country_of_import}</p>
              </div>
              <div>
                <span className="text-sm text-gray-600">Submitted:</span>
                <p className="font-medium text-gray-900">
                  {new Date(existingApplication.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => navigate('/my-listings')}
                className="text-brand-gold-500 hover:text-brand-teal-700 font-medium"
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
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          <span className="text-sm">Back</span>
        </button>

        <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Apply as Verified Importer</h1>
          <p className="text-gray-600 mb-6">
            Verified importers receive a badge on their listings, helping buyers identify trusted sellers who regularly import goods into Ghana.
          </p>

          {userStatus === 'rejected' && existingApplication?.admin_note && (
            <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start space-x-2">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-red-900 mb-1">Previous Application Rejected</h3>
                  <p className="text-sm text-red-700">{existingApplication.admin_note}</p>
                  <p className="text-sm text-red-600 mt-2">You can submit a new application below.</p>
                </div>
              </div>
            </div>
          )}

          {errors.submit && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded flex items-start space-x-2">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>{errors.submit}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Business Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="business_name"
                value={formData.business_name}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
                  errors.business_name ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Your business or trading name"
              />
              {errors.business_name && (
                <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.business_name}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
                  errors.phone ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="0XX XXX XXXX"
              />
              {errors.phone && (
                <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.phone}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Business Location <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="business_location"
                value={formData.business_location}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
                  errors.business_location ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="City or area where your business operates"
              />
              {errors.business_location && (
                <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.business_location}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Products You Import <span className="text-red-500">*</span>
              </label>
              <textarea
                name="products_imported"
                value={formData.products_imported}
                onChange={handleInputChange}
                rows={4}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
                  errors.products_imported ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Describe the types of products you regularly import (e.g., electronics, fashion items, home goods)"
              />
              {errors.products_imported && (
                <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.products_imported}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Country of Import <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="country_of_import"
                value={formData.country_of_import}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
                  errors.country_of_import ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Main country you import from (e.g., China, USA, UK)"
              />
              {errors.country_of_import && (
                <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.country_of_import}</span>
                </div>
              )}
            </div>

            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-start space-x-2 mb-4">
                <Shield className="h-5 w-5 text-brand-gold-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Identity Verification Required</h3>
                  <p className="text-sm text-gray-600">
                    To ensure trust and safety, we require all importer applicants to verify their identity with a government-issued ID and a photo.
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ID Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="id_type"
                    value={formData.id_type}
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
                      errors.id_type ? 'border-red-500' : 'border-gray-300'
                    }`}
                  >
                    <option value="">Select ID type</option>
                    {ID_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  {errors.id_type && (
                    <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                      <AlertCircle className="h-4 w-4" />
                      <span>{errors.id_type}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload ID Document <span className="text-red-500">*</span>
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    Upload a clear photo or PDF of your selected ID. Front side is required; both sides recommended if possible. Max 5MB.
                  </p>
                  <div className="relative">
                    <input
                      type="file"
                      id="id_document"
                      accept="image/*,application/pdf"
                      onChange={handleIdDocumentChange}
                      disabled={isSubmitting}
                      className="hidden"
                    />
                    <label
                      htmlFor="id_document"
                      className={`flex items-center justify-center w-full px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition ${
                        errors.id_document ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <Upload className="h-5 w-5 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-600">
                        {idDocument ? idDocument.name : 'Click to upload ID document'}
                      </span>
                    </label>
                  </div>
                  {idDocumentPreview && (
                    <div className="mt-2">
                      <img src={idDocumentPreview} alt="ID preview" className="h-32 rounded border object-cover" />
                    </div>
                  )}
                  {idDocument && idDocument.type === 'application/pdf' && (
                    <div className="mt-2 text-sm text-gray-600 flex items-center">
                      <FileText className="h-4 w-4 mr-1" />
                      PDF uploaded
                    </div>
                  )}
                  {errors.id_document && (
                    <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                      <AlertCircle className="h-4 w-4" />
                      <span>{errors.id_document}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Upload Passport-sized Face Photo <span className="text-red-500">*</span>
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    Upload a clear, well-lit full-face photo. No sunglasses or masks. Face must be fully visible. Max 5MB.
                  </p>
                  <div className="relative">
                    <input
                      type="file"
                      id="face_photo"
                      accept="image/*"
                      onChange={handleFacePhotoChange}
                      disabled={isSubmitting}
                      className="hidden"
                    />
                    <label
                      htmlFor="face_photo"
                      className={`flex items-center justify-center w-full px-4 py-3 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition ${
                        errors.face_photo ? 'border-red-500 bg-red-50' : 'border-gray-300'
                      } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <Upload className="h-5 w-5 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-600">
                        {facePhoto ? facePhoto.name : 'Click to upload face photo'}
                      </span>
                    </label>
                  </div>
                  {facePhotoPreview && (
                    <div className="mt-2">
                      <img src={facePhotoPreview} alt="Face photo preview" className="h-32 rounded border object-cover" />
                    </div>
                  )}
                  {errors.face_photo && (
                    <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                      <AlertCircle className="h-4 w-4" />
                      <span>{errors.face_photo}</span>
                    </div>
                  )}
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <input
                      type="checkbox"
                      id="privacy_confirm"
                      checked={privacyConfirmed}
                      onChange={(e) => {
                        setPrivacyConfirmed(e.target.checked);
                        if (e.target.checked && errors.privacy) {
                          setErrors({ ...errors, privacy: '' });
                        }
                      }}
                      className="mt-1"
                    />
                    <label htmlFor="privacy_confirm" className="text-sm text-gray-700 cursor-pointer">
                      <span className="font-medium">I confirm that these documents are mine and accurate.</span>
                      <span className="block text-gray-600 mt-1">
                        Your documents are used only for verification purposes and are securely stored. We respect your privacy.
                      </span>
                    </label>
                  </div>
                  {errors.privacy && (
                    <div className="flex items-center space-x-1 text-red-600 text-sm mt-2">
                      <AlertCircle className="h-4 w-4" />
                      <span>{errors.privacy}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="font-semibold text-blue-900 mb-2">What happens next?</h3>
              <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
                <li>Our team will review your application and documents within 1-3 business days</li>
                <li>You can continue listing and selling products while we review</li>
                <li>If approved, you will receive a Verified Importer badge on all your listings</li>
                <li>The badge helps buyers identify trusted importers</li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-6">
              <button
                type="submit"
                disabled={isSubmitting || uploadingIdDoc || uploadingFacePhoto}
                className="flex-1 bg-brand-gold-500 text-white py-3 rounded-lg font-semibold hover:bg-brand-gold-600 disabled:bg-gray-400 transition"
              >
                {uploadingIdDoc ? 'Uploading ID document...' : uploadingFacePhoto ? 'Uploading face photo...' : isSubmitting ? 'Submitting...' : 'Submit Application'}
              </button>
              <button
                type="button"
                onClick={() => navigate(-1)}
                disabled={isSubmitting || uploadingIdDoc || uploadingFacePhoto}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
