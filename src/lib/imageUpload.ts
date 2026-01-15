import { supabase } from './supabase';

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ALLOWED_DOCUMENT_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_IMAGES = 5;

export interface ImageFile {
  file: File;
  preview: string;
  id: string;
}

export interface ImageValidationError {
  file: string;
  message: string;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Only JPG, JPEG, PNG, and WebP images are allowed';
  }

  if (file.size > MAX_FILE_SIZE) {
    return 'Image size must be less than 5MB';
  }

  return null;
}

export function validateImageFiles(files: File[]): ImageValidationError[] {
  const errors: ImageValidationError[] = [];

  if (files.length > MAX_IMAGES) {
    errors.push({
      file: 'general',
      message: `Maximum ${MAX_IMAGES} images allowed`,
    });
    return errors;
  }

  files.forEach((file) => {
    const error = validateImageFile(file);
    if (error) {
      errors.push({
        file: file.name,
        message: error,
      });
    }
  });

  return errors;
}

export function createImagePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        resolve(e.target.result as string);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToStorage(
  file: File,
  userId: string,
  listingId: string
): Promise<string> {
  const timestamp = Date.now();
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${listingId}/${timestamp}-${Math.random().toString(36).substring(7)}.${fileExt}`;

  const { data, error } = await supabase.storage
    .from('listing-images')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(`Failed to upload image: ${error.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from('listing-images')
    .getPublicUrl(data.path);

  return publicUrlData.publicUrl;
}

export async function uploadMultipleImages(
  files: File[],
  userId: string,
  listingId: string,
  onProgress?: (index: number, total: number) => void
): Promise<string[]> {
  const uploadedUrls: string[] = [];

  for (let i = 0; i < files.length; i++) {
    try {
      const url = await uploadImageToStorage(files[i], userId, listingId);
      uploadedUrls.push(url);
      onProgress?.(i + 1, files.length);
    } catch (error) {
      throw new Error(`Failed to upload image ${i + 1}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  return uploadedUrls;
}

export function cleanupImagePreviews(imageFiles: ImageFile[]) {
  imageFiles.forEach((imageFile) => {
    URL.revokeObjectURL(imageFile.preview);
  });
}

export function validateDocumentFile(file: File): string | null {
  if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
    return 'Only JPG, PNG, WebP images and PDF files are allowed';
  }

  if (file.size > MAX_FILE_SIZE) {
    return 'File size must be less than 5MB';
  }

  return null;
}

export async function uploadVerificationDocument(
  file: File,
  userId: string,
  documentType: 'id_document' | 'face_photo'
): Promise<string> {
  const validationError = validateDocumentFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const bucket = 'importer-documents';
  const subfolder = documentType === 'id_document' ? 'id-documents' : 'face-photos';
  const timestamp = Date.now();
  const fileExt = file.name.split('.').pop();
  const applicationId = `app_${timestamp}`;
  const fileName = `${subfolder}/${userId}/${applicationId}/${documentType}_${timestamp}.${fileExt}`;

  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error(`Failed to upload document:`, error);
    throw new Error(`Failed to upload document: ${error.message}`);
  }

  return data.path;
}

export function createDocumentPreview(file: File): Promise<string | null> {
  if (file.type === 'application/pdf') {
    return Promise.resolve(null);
  }
  return createImagePreview(file);
}

export function extractObjectKeyFromPath(storedValue: string | null): string | null {
  if (!storedValue) {
    return null;
  }

  if (storedValue.startsWith('http://') || storedValue.startsWith('https://')) {
    const patterns = [
      '/storage/v1/object/public/importer-verification/',
      '/storage/v1/object/public/importer-documents/',
      '/storage/v1/object/sign/importer-verification/',
      '/storage/v1/object/sign/importer-documents/',
    ];

    for (const pattern of patterns) {
      const parts = storedValue.split(pattern);
      if (parts.length === 2) {
        const objectKey = parts[1].split('?')[0];
        return objectKey;
      }
    }

    return null;
  }

  return storedValue;
}

export async function getSignedDocumentUrl(
  path: string,
  documentType: 'id_document' | 'face_photo',
  expiresIn: number = 3600
): Promise<string> {
  const bucket = 'importer-documents';

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);

  if (error) {
    console.error('Failed to generate signed URL:', error);
    throw new Error(`Failed to generate signed URL: ${error.message}`);
  }

  return data.signedUrl;
}

export function getPublicDocumentUrl(path: string): string {
  const bucket = 'importer-documents';

  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);

  return data.publicUrl;
}
