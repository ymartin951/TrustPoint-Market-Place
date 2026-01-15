import { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { trackReportListing } from '../lib/analytics';

interface ReportListingModalProps {
  isOpen: boolean;
  onClose: () => void;
  listing: {
    id: string;
    title: string;
    price_ghs: number;
    user_id: string;
    imageUrl?: string;
  };
  sellerName?: string;
}

const REPORT_REASONS = [
  { value: 'SCAM_FRAUD', label: 'Scam / Fraud' },
  { value: 'PROHIBITED_ITEM', label: 'Prohibited item' },
  { value: 'FAKE_MISLEADING', label: 'Fake / misleading information' },
  { value: 'HARASSMENT_INAPPROPRIATE', label: 'Harassment / hate / inappropriate content' },
  { value: 'SPAM_DUPLICATE', label: 'Spam / duplicate listing' },
  { value: 'STOLEN_ITEM', label: 'Stolen item (suspected)' },
  { value: 'OTHER', label: 'Other' }
];

export function ReportListingModal({ isOpen, onClose, listing, sellerName }: ReportListingModalProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    reason: '',
    details: '',
    reporterContact: user?.email || user?.phone || '',
    confirmTruthful: false
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.reason) {
      showToast('Please select a reason', 'error');
      return;
    }

    if (formData.details.length < 10) {
      showToast('Please provide more details (at least 10 characters)', 'error');
      return;
    }

    if (!formData.confirmTruthful) {
      showToast('Please confirm your report is truthful', 'error');
      return;
    }

    if (!user && !formData.reporterContact) {
      showToast('Please provide your email or phone number', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const reportData: any = {
        listing_id: listing.id,
        listing_owner_id: listing.user_id,
        reporter_user_id: user?.id || null,
        reporter_contact: formData.reporterContact || null,
        reason: formData.reason,
        details: formData.details,
        status: 'OPEN'
      };

      const { data: existingReport, error: checkError } = await supabase
        .from('listing_reports')
        .select('id')
        .eq('listing_id', listing.id)
        .eq('reason', formData.reason)
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .maybeSingle();

      if (checkError) {
        console.error('Error checking existing report:', checkError);
      }

      if (existingReport) {
        showToast('You have already reported this listing for this reason', 'info');
        onClose();
        return;
      }

      const { error } = await supabase
        .from('listing_reports')
        .insert(reportData);

      if (error) throw error;

      trackReportListing({
        listingId: listing.id,
        reason: formData.reason,
      });

      showToast('Thanks. Your report has been sent to TrustPoint Safety.', 'success');
      setFormData({
        reason: '',
        details: '',
        reporterContact: user?.email || user?.phone || '',
        confirmTruthful: false
      });
      onClose();
    } catch (error) {
      console.error('Error submitting report:', error);
      showToast('Failed to submit report. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setFormData({
        reason: '',
        details: '',
        reporterContact: user?.email || user?.phone || '',
        confirmTruthful: false
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <h2 className="text-xl font-bold">Report this listing</h2>
          </div>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex gap-4">
              {listing.imageUrl && (
                <img
                  src={listing.imageUrl}
                  alt={listing.title}
                  className="w-20 h-20 object-cover rounded"
                />
              )}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-gray-900 truncate">{listing.title}</h3>
                <p className="text-brand-gold-600 font-bold">GH₵ {listing.price_ghs.toLocaleString()}</p>
                {sellerName && (
                  <p className="text-sm text-gray-600">Seller: {sellerName}</p>
                )}
                <p className="text-xs text-gray-500">ID: {listing.id}</p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-gray-700 mb-4">
              Your report helps keep TrustPoint safe. Please provide accurate information about why you're reporting this listing.
            </p>
            <p className="text-sm text-gray-600">
              Note: False reports may result in restrictions on your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for report <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {REPORT_REASONS.map((reason) => (
                  <label key={reason.value} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="reason"
                      value={reason.value}
                      checked={formData.reason === reason.value}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      className="text-brand-gold-500 focus:ring-brand-gold-500"
                      required
                    />
                    <span className="text-sm">{reason.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Please provide details <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.details}
                onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                rows={5}
                minLength={10}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                placeholder="Explain why you're reporting this listing (minimum 10 characters)..."
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.details.length} / 10 minimum characters
              </p>
            </div>

            {!user && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your email or phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.reporterContact}
                  onChange={(e) => setFormData({ ...formData, reporterContact: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                  placeholder="your@email.com or +233XXXXXXXXX"
                />
              </div>
            )}

            <div className="border-t border-gray-200 pt-4">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.confirmTruthful}
                  onChange={(e) => setFormData({ ...formData, confirmTruthful: e.target.checked })}
                  required
                  className="mt-1 text-brand-gold-500 focus:ring-brand-gold-500"
                />
                <span className="text-sm text-gray-700">
                  I confirm this report is truthful and submitted in good faith. I understand that false reports may result in action against my account.
                </span>
              </label>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-4 py-3 bg-brand-gold-500 text-white rounded-lg font-medium hover:bg-brand-gold-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}