import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, CheckCircle, Clock, XCircle, FileText } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';

interface Application {
  id: string;
  business_name: string;
  description: string;
  document_urls: string[];
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  admin_notes?: string;
}

export function ImporterVerification() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [businessName, setBusinessName] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [existingApplication, setExistingApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchExistingApplication();
  }, [user, navigate]);

  const fetchExistingApplication = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('importer_applications')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setExistingApplication(data);
      }
    } catch (err: any) {
      console.error('Error fetching application:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setFiles([...files, ...newFiles]);
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const uploadDocuments = async (): Promise<string[]> => {
    const uploadedUrls: string[] = [];

    for (const file of files) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user?.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from('importer-documents')
        .upload(fileName, file);

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('importer-documents')
        .getPublicUrl(fileName);

      uploadedUrls.push(urlData.publicUrl);
    }

    return uploadedUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      showToast('Please log in to apply', 'error');
      return;
    }

    if (!businessName.trim() || !description.trim()) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    if (files.length === 0) {
      showToast('Please upload at least one document', 'error');
      return;
    }

    try {
      setUploading(true);

      const documentUrls = await uploadDocuments();

      const { error: appError } = await supabase
        .from('importer_applications')
        .insert({
          user_id: user.id,
          business_name: businessName,
          description: description,
          document_urls: documentUrls,
          status: 'pending',
        });

      if (appError) throw appError;

      const { error: userError } = await supabase
        .from('users')
        .update({ importer_verification_status: 'pending' })
        .eq('id', user.id);

      if (userError) throw userError;

      showToast('Your application has been submitted for review!', 'success');
      fetchExistingApplication();

      setBusinessName('');
      setDescription('');
      setFiles([]);
    } catch (err: any) {
      console.error('Error submitting application:', err);
      showToast(err.message || 'Failed to submit application', 'error');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (existingApplication && existingApplication.status === 'pending') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-center mb-6">
              <Clock className="h-16 w-16 text-yellow-500" />
            </div>
            <h2 className="text-2xl font-bold text-center mb-4">Application Under Review</h2>
            <p className="text-gray-600 text-center mb-6">
              Your importer verification application has been submitted and is currently being reviewed by our team.
              We'll notify you once a decision has been made.
            </p>
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <p><strong>Business Name:</strong> {existingApplication.business_name}</p>
              <p><strong>Submitted:</strong> {new Date(existingApplication.created_at).toLocaleDateString()}</p>
              <p><strong>Status:</strong> <span className="text-yellow-600 font-medium">Pending Review</span></p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (existingApplication && existingApplication.status === 'approved') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-center mb-6">
              <CheckCircle className="h-16 w-16 text-brand-gold-500" />
            </div>
            <h2 className="text-2xl font-bold text-center mb-4">Verified Importer</h2>
            <p className="text-gray-600 text-center mb-6">
              Congratulations! You are now a verified importer on TrustPoint GH.
              Your verified badge will be displayed on all your listings.
            </p>
            <div className="bg-brand-teal-50 rounded-lg p-4 space-y-2">
              <p><strong>Business Name:</strong> {existingApplication.business_name}</p>
              <p><strong>Verified:</strong> <span className="text-brand-gold-500 font-medium">Active</span></p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (existingApplication && existingApplication.status === 'rejected') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-3xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-center mb-6">
              <XCircle className="h-16 w-16 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-center mb-4">Application Not Approved</h2>
            <p className="text-gray-600 text-center mb-6">
              Unfortunately, your importer verification application was not approved at this time.
              You can submit a new application with additional documentation.
            </p>
            {existingApplication.admin_notes && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-sm font-semibold text-red-800 mb-2">Reason:</p>
                <p className="text-red-700 whitespace-pre-wrap">{existingApplication.admin_notes}</p>
              </div>
            )}
            <div className="bg-gray-50 rounded-lg p-4 space-y-2 mb-6">
              <p><strong>Business Name:</strong> {existingApplication.business_name}</p>
              <p><strong>Status:</strong> <span className="text-red-600 font-medium">Not Approved</span></p>
            </div>
            <button
              onClick={() => setExistingApplication(null)}
              className="w-full bg-brand-gold-500 text-white py-3 rounded-lg hover:bg-brand-gold-600 transition"
            >
              Re-apply
            </button>
            <p className="text-sm text-gray-500 text-center mt-4">
              You can continue selling as a regular seller while you prepare a new application.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold mb-2">Apply for Verified Importer Status</h1>
          <p className="text-gray-600 mb-6">
            Verified Importer status helps buyers trust sellers who import goods into Ghana.
            Complete the form below to apply for verification.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Business / Importer Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Enter your business name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell us how you import goods (e.g., what products, from where, how often)"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Upload Proof Documents <span className="text-red-500">*</span>
              </label>
              <p className="text-sm text-gray-500 mb-3">
                Upload at least one document: import documents, container/shipment photos, business registration, etc.
              </p>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <label className="cursor-pointer">
                  <span className="text-brand-gold-500 hover:text-brand-teal-700 font-medium">
                    Choose files
                  </span>
                  <input
                    type="file"
                    onChange={handleFileChange}
                    multiple
                    accept="image/*,.pdf,.doc,.docx"
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-gray-500 mt-2">
                  Images, PDFs, or documents
                </p>
              </div>

              {files.length > 0 && (
                <div className="mt-4 space-y-2">
                  {files.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <FileText className="h-5 w-5 text-gray-400" />
                        <span className="text-sm text-gray-700">{file.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={uploading || files.length === 0}
              className="w-full bg-brand-gold-500 text-white py-3 rounded-lg font-medium hover:bg-brand-gold-600 transition disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {uploading ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
