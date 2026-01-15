import { useState, FormEvent, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { X, AlertCircle, Image as ImageIcon, Loader2 } from 'lucide-react';
import { CATEGORIES, GHANA_REGIONS, CONDITIONS } from '../../types';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { AdminLayout } from '../../components/AdminLayout';
import { useToast } from '../../context/ToastContext';
import {
  validateImageFiles,
  createImagePreview,
  uploadMultipleImages,
  cleanupImagePreviews,
  ImageFile,
} from '../../lib/imageUpload';

interface FormErrors {
  [key: string]: string;
}

interface ExistingImage {
  id: string;
  image_url: string;
  sort_order: number;
  is_primary: boolean;
}

const STATUSES = ['pending', 'approved', 'rejected', 'active', 'sold', 'paused', 'inactive'];

export default function AdminEditListing() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    condition: 'good' as const,
    region: '',
    city: '',
    status: 'active',
  });

  const [existingImages, setExistingImages] = useState<ExistingImage[]>([]);
  const [newImageFiles, setNewImageFiles] = useState<ImageFile[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');

  useEffect(() => {
    if (id && user) {
      fetchListing();
    }
  }, [id, user]);

  const fetchListing = async () => {
    if (!id || !user) return;

    try {
      setLoading(true);

      const { data: listing, error: listingError } = await supabase
        .from('listings')
        .select('*')
        .eq('id', id)
        .single();

      if (listingError) throw listingError;

      if (!listing) {
        setNotFound(true);
        return;
      }

      setFormData({
        title: listing.title || '',
        description: listing.description || '',
        price: listing.price_ghs?.toString() || '',
        category: listing.category || '',
        condition: listing.condition || 'good',
        region: listing.region || '',
        city: listing.city || '',
        status: listing.status || 'active',
      });

      const { data: images, error: imagesError } = await supabase
        .from('listing_images')
        .select('*')
        .eq('listing_id', id)
        .order('sort_order', { ascending: true });

      if (imagesError) throw imagesError;

      setExistingImages(images || []);
    } catch (err: any) {
      showToast(err.message || 'Failed to load listing', 'error');
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (formData.title.length < 5) newErrors.title = 'Title must be at least 5 characters';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (formData.description.length < 20) newErrors.description = 'Description must be at least 20 characters';
    if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = 'Valid price is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.region) newErrors.region = 'Region is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';

    const totalImages = existingImages.length + newImageFiles.length;
    if (totalImages === 0) newErrors.images = 'At least one image is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    if (!user || !id) {
      setErrors({ ...errors, submit: 'Invalid request' });
      return;
    }

    setIsSubmitting(true);
    setUploadProgress('Updating listing...');

    try {
      const { error: updateError } = await supabase
        .from('listings')
        .update({
          title: formData.title,
          description: formData.description,
          price_ghs: parseFloat(formData.price),
          category: formData.category,
          condition: formData.condition,
          region: formData.region,
          city: formData.city,
          status: formData.status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (updateError) throw updateError;

      if (newImageFiles.length > 0) {
        setUploadProgress('Uploading new images...');

        const files = newImageFiles.map(img => img.file);
        const uploadedUrls = await uploadMultipleImages(
          files,
          user.id,
          id,
          (current, total) => {
            setUploadProgress(`Uploading image ${current} of ${total}...`);
          }
        );

        setUploadProgress('Saving image data...');

        const startOrder = existingImages.length;
        const imageInserts = uploadedUrls.map((url, index) => ({
          listing_id: id,
          image_url: url,
          sort_order: startOrder + index,
          is_primary: existingImages.length === 0 && index === 0,
        }));

        const { error: imagesError } = await supabase
          .from('listing_images')
          .insert(imageInserts);

        if (imagesError) throw imagesError;
      }

      cleanupImagePreviews(newImageFiles);
      showToast('Listing updated successfully', 'success');
      navigate('/admin/listings');
    } catch (err: any) {
      showToast(err.message || 'Failed to update listing', 'error');
      setErrors({ ...errors, submit: err.message || 'Failed to update listing' });
      setUploadProgress('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    const totalImages = existingImages.length + newImageFiles.length;
    const remainingSlots = 5 - totalImages;
    const filesToAdd = files.slice(0, remainingSlots);

    const validationErrors = validateImageFiles(filesToAdd);

    if (validationErrors.length > 0) {
      setErrors({
        ...errors,
        images: validationErrors.map(e => `${e.file}: ${e.message}`).join('; ')
      });
      return;
    }

    try {
      const newImages: ImageFile[] = await Promise.all(
        filesToAdd.map(async (file) => ({
          file,
          preview: await createImagePreview(file),
          id: `${Date.now()}-${Math.random().toString(36).substring(7)}`,
        }))
      );

      setNewImageFiles([...newImageFiles, ...newImages]);
      setErrors({ ...errors, images: '' });
    } catch (err) {
      setErrors({ ...errors, images: 'Failed to process images' });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveExistingImage = async (imageId: string) => {
    if (!confirm('Are you sure you want to remove this image?')) return;

    try {
      const { error } = await supabase
        .from('listing_images')
        .delete()
        .eq('id', imageId);

      if (error) throw error;

      setExistingImages(existingImages.filter(img => img.id !== imageId));
      showToast('Image removed successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to remove image', 'error');
      setErrors({ ...errors, images: err.message || 'Failed to remove image' });
    }
  };

  const handleRemoveNewImage = (imageId: string) => {
    const imageToRemove = newImageFiles.find(img => img.id === imageId);
    if (imageToRemove) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
    setNewImageFiles(newImageFiles.filter(img => img.id !== imageId));
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading listing...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

  if (notFound) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Listing Not Found</h1>
          <p className="text-gray-600 mb-6">
            {errors.submit || 'The listing you are trying to edit does not exist.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('/admin/listings')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Back to Listings
          </button>
        </div>
      </AdminLayout>
    );
  }

  const totalImages = existingImages.length + newImageFiles.length;

  return (
    <AdminLayout>
      <div className="max-w-4xl">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 md:p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Edit Listing</h1>
          <p className="text-gray-600 mb-8">Update listing details and status</p>

          {errors.submit && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded flex items-start space-x-2">
              <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
              <span>{errors.submit}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Item Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.title ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., iPhone 14 Pro Max 256GB"
              />
              {errors.title && (
                <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.title}</span>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={5}
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Describe the item in detail"
              />
              {errors.description && (
                <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.description}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price (GHS) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  value={formData.price}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.price ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                />
                {errors.price && (
                  <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.price}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.category ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select Category</option>
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                {errors.category && (
                  <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.category}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Condition <span className="text-red-500">*</span>
                </label>
                <select
                  name="condition"
                  value={formData.condition}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {CONDITIONS.map((condition) => (
                    <option key={condition.value} value={condition.value}>{condition.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Region <span className="text-red-500">*</span>
                </label>
                <select
                  name="region"
                  value={formData.region}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.region ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select Region</option>
                  {GHANA_REGIONS.map((region) => (
                    <option key={region} value={region}>{region}</option>
                  ))}
                </select>
                {errors.region && (
                  <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.region}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.city ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="e.g., Accra"
                />
                {errors.city && (
                  <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{errors.city}</span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Photos <span className="text-red-500">*</span>
              </label>

              {(existingImages.length > 0 || newImageFiles.length > 0) && (
                <div className="mb-4 grid grid-cols-3 md:grid-cols-4 gap-3">
                  {existingImages.map((image, index) => (
                    <div key={image.id} className="relative group aspect-square">
                      <img
                        src={image.image_url}
                        alt={`Existing ${index + 1}`}
                        className="w-full h-full object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveExistingImage(image.id);
                        }}
                        className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      {image.is_primary && (
                        <span className="absolute top-1 left-1 bg-brand-gold-500 text-white text-xs px-2 py-1 rounded font-medium">
                          Primary
                        </span>
                      )}
                    </div>
                  ))}
                  {newImageFiles.map((imageFile, index) => (
                    <div key={imageFile.id} className="relative group aspect-square">
                      <img
                        src={imageFile.preview}
                        alt={`New ${index + 1}`}
                        className="w-full h-full object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleRemoveNewImage(imageFile.id);
                        }}
                        className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      <span className="absolute bottom-1 left-1 bg-blue-600 text-white text-xs px-2 py-1 rounded font-medium">
                        New
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {totalImages < 5 && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                  />

                  <div
                    onClick={handleBrowseClick}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition cursor-pointer bg-gray-50"
                  >
                    <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm text-gray-600 mb-1">
                      <span className="text-blue-600 font-medium">Click to upload</span> more images
                    </p>
                    <p className="text-xs text-gray-500">
                      PNG, JPG, JPEG or WebP (max 5MB per image)
                    </p>
                  </div>
                </>
              )}

              {errors.images && (
                <div className="flex items-center space-x-1 text-red-600 text-sm mt-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.images}</span>
                </div>
              )}

              <p className="text-sm text-gray-500 mt-2">
                {totalImages}/5 photos
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition"
              >
                {isSubmitting ? uploadProgress || 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => {
                  cleanupImagePreviews(newImageFiles);
                  navigate('/admin/listings');
                }}
                disabled={isSubmitting}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
