export const TRUSTPOINT_PAY_ENABLED =
  import.meta.env.VITE_TRUSTPOINT_PAY_ENABLED === 'true' || false;

export const AI_DESCRIPTION_ENABLED =
  import.meta.env.VITE_AI_DESCRIPTION_ENABLED === 'true' || false;

export const WHATSAPP_SUPPORT_NUMBER = '+233 542 224 630';
export const WHATSAPP_SUPPORT_LINK = `https://wa.me/233542224630?text=Hello%20TrustPoint%2C%20I%20need%20support`;

export const TRUSTPOINT_PAY_MESSAGES = {
  title: 'TrustPoint Pay is coming soon',
  body: 'Secure payments (escrow) are not available yet. For now, please pay only after you inspect the item.',
  safetyTip: 'Only pay after you inspect the item.',
  securityWarning: 'TrustPoint will NEVER ask for your Mobile Money PIN or OTP.',
  ctaText: 'Chat with us on WhatsApp',
};
