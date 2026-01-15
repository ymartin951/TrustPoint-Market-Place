import { normalizeGhanaPhone } from './phoneUtils';

export interface ImporterNotificationData {
  applicantName: string;
  status: 'approved' | 'rejected';
  adminNote?: string;
  phone: string;
}

export function buildImporterStatusMessage(data: ImporterNotificationData): string {
  const { applicantName, status, adminNote } = data;

  if (status === 'approved') {
    const noteSection = adminNote ? `\n\n${adminNote}` : '';
    return `Hello ${applicantName}, your Importer Verification on TrustPoint has been APPROVED ✅.\n\nYou can now list items as a Verified Importer.${noteSection}\n\nThank you.`;
  }

  if (status === 'rejected') {
    const reasonSection = adminNote
      ? `\nReason: ${adminNote}`
      : '\nReason: Application did not meet verification requirements.';
    return `Hello ${applicantName}, your Importer Verification on TrustPoint was NOT approved at this time.${reasonSection}\n\nYou can continue selling as a regular seller, and you may re-apply anytime.\n\nThank you.`;
  }

  return '';
}

export function openWhatsAppNotification(data: ImporterNotificationData): void {
  const normalizedPhone = normalizeGhanaPhone(data.phone);

  if (!normalizedPhone) {
    throw new Error('Invalid phone number format');
  }

  const phoneNumber = normalizedPhone.substring(1);

  const message = buildImporterStatusMessage(data);
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

  window.open(whatsappUrl, '_blank');
}

export function validatePhoneForNotification(phone: string | null | undefined): boolean {
  if (!phone) return false;
  const normalized = normalizeGhanaPhone(phone);
  return normalized !== null;
}
