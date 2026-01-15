import { useState, FormEvent, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { CATEGORIES, GHANA_REGIONS, CONDITIONS } from '../types';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import {
  validateImageFiles,
  createImagePreview,
  uploadMultipleImages,
  cleanupImagePreviews,
  ImageFile,
} from '../lib/imageUpload';
import { trackActivity } from '../lib/trust';
import { trackListingCreate } from '../lib/analytics';
import { AIDescriptionGenerator } from '../components/AIDescriptionGenerator';

interface FormErrors {
  [key: string]: string;
}

export function CreateListing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    category: '',
    condition: 'good' as const,
    region: '',
    city_town: '',
    is_already_in_ghana: false,
  });
  const [imageFiles, setImageFiles] = useState<ImageFile[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (formData.title.length < 5) newErrors.title = 'Title must be at least 5 characters';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (formData.description.length < 20) newErrors.description = 'Description must be at least 20 characters';
    if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = 'Valid price is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (!formData.region) newErrors.region = 'Region is required';
    if (imageFiles.length === 0) newErrors.images = 'At least one image is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    if (!user) {
      setErrors({ ...errors, submit: 'You must be logged in to create a listing' });
      return;
    }

    setIsSubmitting(true);
    setUploadProgress('Creating listing...');

    try {
      const { data: listingData, error: listingError } = await supabase
        .from('listings')
        .insert([{
          user_id: user.id,
          title: formData.title,
          description: formData.description,
          price_ghs: parseFloat(formData.price),
          category: formData.category,
          condition: formData.condition,
          region: formData.region,
          city: null,
          city_town: formData.city_town || null,
          is_already_in_ghana: formData.is_already_in_ghana,
          status: 'pending',
        }])
        .select()
        .single();

      if (listingError) throw listingError;

      setUploadProgress('Uploading images...');

      const files = imageFiles.map(img => img.file);
      const uploadedUrls = await uploadMultipleImages(
        files,
        user.id,
        listingData.id,
        (current, total) => {
          setUploadProgress(`Uploading image ${current} of ${total}...`);
        }
      );

      setUploadProgress('Saving image data...');

      const imageInserts = uploadedUrls.map((url, index) => ({
        listing_id: listingData.id,
        image_url: url,
        sort_order: index,
        is_primary: index === 0,
      }));

      const { error: imagesError } = await supabase
        .from('listing_images')
        .insert(imageInserts);

      if (imagesError) throw imagesError;

      trackActivity(user.id, 'listing').catch(err =>
        console.error('Failed to track listing activity:', err)
      );

      trackListingCreate({ category: formData.category });

      cleanupImagePreviews(imageFiles);
      navigate(`/listing/${listingData.id}`);
    } catch (err: any) {
      setErrors({ ...errors, submit: err.message || 'Failed to create listing' });
      setUploadProgress('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    if (files.length === 0) return;

    const remainingSlots = 5 - imageFiles.length;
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
      const newImageFiles: ImageFile[] = await Promise.all(
        filesToAdd.map(async (file) => ({
          file,
          preview: await createImagePreview(file),
          id: `${Date.now()}-${Math.random().toString(36).substring(7)}`,
        }))
      );

      setImageFiles([...imageFiles, ...newImageFiles]);
      setErrors({ ...errors, images: '' });
    } catch (err) {
      setErrors({ ...errors, images: 'Failed to process images' });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveImage = (id: string) => {
    const imageToRemove = imageFiles.find(img => img.id === id);
    if (imageToRemove) {
      URL.revokeObjectURL(imageToRemove.preview);
    }
    setImageFiles(imageFiles.filter(img => img.id !== id));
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

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Create New Listing</h1>
          <p className="text-gray-600 mb-8">Sell your items quickly and safely</p>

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
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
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
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
                  errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Describe your item in detail (condition, features, etc.)"
              />
              {errors.description && (
                <div className="flex items-center space-x-1 text-red-600 text-sm mt-1">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.description}</span>
                </div>
              )}

              {imageFiles.length > 0 && (
                <div className="mt-3">
                  <AIDescriptionGenerator
                    imageUrl={imageFiles[0]?.preview || ''}
                    category={formData.category}
                    condition={formData.condition}
                    location={formData.region}
                    onDescriptionGenerated={(description) => {
                      setFormData({ ...formData, description });
                      setErrors({ ...errors, description: '' });
                    }}
                    disabled={isSubmitting}
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    AI-generated description is editable. Review and adjust before publishing.
                  </p>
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
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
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
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                >
                  {CONDITIONS.map((condition) => (
                    <option key={condition.value} value={condition.value}>{condition.label}</option>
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
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500 ${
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
                  City/Town
                </label>
                <input
                  type="text"
                  name="city_town"
                  value={formData.city_town}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                  placeholder="e.g., Accra, Kumasi, Tema"
                />
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <label className="flex items-start cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.is_already_in_ghana}
                  onChange={(e) => setFormData({ ...formData, is_already_in_ghana: e.target.checked })}
                  className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <div className="ml-3">
                  <span className="text-sm font-medium text-gray-900">Item already in Ghana</span>
                  <p className="text-xs text-gray-600 mt-1">
                    Check this if the item is physically available in Ghana and ready for local purchase. No international shipping required.
                  </p>
                </div>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Photos <span className="text-red-500">*</span>
              </label>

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
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-brand-gold-500 transition cursor-pointer bg-gray-50"
              >
                <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-600 mb-1">
                  <span className="text-brand-gold-500 font-medium">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">
                  PNG, JPG, JPEG or WebP (max 5MB per image, up to 5 images)
                </p>
              </div>

              {imageFiles.length > 0 && (
                <div className="mt-4 grid grid-cols-3 md:grid-cols-4 gap-3">
                  {imageFiles.map((imageFile, index) => (
                    <div key={imageFile.id} className="relative group aspect-square">
                      <img
                        src={imageFile.preview}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-full object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(imageFile.id)}
                        className="absolute top-1 right-1 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      {index === 0 && (
                        <span className="absolute top-1 left-1 bg-brand-gold-500 text-white text-xs px-2 py-1 rounded font-medium">
                          Primary
                        </span>
                      )}
                      <span className="absolute bottom-1 left-1 bg-gray-900 text-white text-xs px-2 py-1 rounded">
                        {index + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {errors.images && (
                <div className="flex items-center space-x-1 text-red-600 text-sm mt-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>{errors.images}</span>
                </div>
              )}

              <p className="text-sm text-gray-500 mt-2">
                {imageFiles.length}/5 photos added
                {imageFiles.length > 0 && ' • First image will be the primary photo'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-6">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 bg-brand-gold-500 text-white py-3 rounded-lg font-semibold hover:bg-brand-gold-600 disabled:bg-gray-400 transition"
              >
                {isSubmitting ? uploadProgress || 'Creating...' : 'Create Listing'}
              </button>
              <button
                type="button"
                onClick={() => {
                  cleanupImagePreviews(imageFiles);
                  navigate(-1);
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
    </div>
  );
}
