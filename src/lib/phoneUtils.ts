export interface PhoneValidationResult {
  isValid: boolean;
  normalized?: string;
  error?: string;
}

export function normalizeGhanaPhone(input: string): string | null {
  if (!input || typeof input !== 'string') {
    return null;
  }

  let cleaned = input.trim().replace(/[\s\-\(\)]/g, '');

  if (cleaned.startsWith('+233')) {
    cleaned = cleaned.substring(4);
  } else if (cleaned.startsWith('233')) {
    cleaned = cleaned.substring(3);
  } else if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }

  if (!/^\d{9}$/.test(cleaned)) {
    return null;
  }

  return `+233${cleaned}`;
}

export function validateGhanaPhone(input: string): PhoneValidationResult {
  if (!input || !input.trim()) {
    return {
      isValid: false,
      error: 'Phone number is required',
    };
  }

  const normalized = normalizeGhanaPhone(input);

  if (!normalized) {
    return {
      isValid: false,
      error: 'Please enter a valid Ghana phone number',
    };
  }

  return {
    isValid: true,
    normalized,
  };
}

export function formatGhanaPhoneForDisplay(phone: string): string {
  const normalized = normalizeGhanaPhone(phone);
  if (!normalized) return phone;

  const digits = normalized.substring(4);
  return `+233 ${digits.substring(0, 2)} ${digits.substring(2, 5)} ${digits.substring(5)}`;
}

export function generateWhatsAppMessage(
  buyerName: string | null | undefined,
  listingTitle: string | null | undefined
): string {
  const name = buyerName?.trim() || 'a buyer';
  const title = listingTitle?.trim() || 'your product';

  return `Hi, I'm ${name}, and I saw your listing '${title}' on TrustPoint. Is the listing still available?`;
}

export function getWhatsAppLink(phone: string, message?: string): string | null {
  const normalized = normalizeGhanaPhone(phone);
  if (!normalized) return null;

  const phoneNumber = normalized.substring(1);

  const baseUrl = `https://wa.me/${phoneNumber}`;

  if (message) {
    return `${baseUrl}?text=${encodeURIComponent(message)}`;
  }

  return baseUrl;
}
