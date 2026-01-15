interface GAEvent {
  action: string;
  category?: string;
  label?: string;
  value?: number;
  [key: string]: any;
}

interface WindowWithGA extends Window {
  gtag?: (...args: any[]) => void;
  dataLayer?: any[];
}

declare const window: WindowWithGA;

const isDevelopment = import.meta.env.DEV;
const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

const recentEvents = new Map<string, number>();
const DEDUP_WINDOW_MS = 10000;

export function isAnalyticsEnabled(): boolean {
  if (isDevelopment) return false;
  if (!GA_MEASUREMENT_ID || GA_MEASUREMENT_ID === '') return false;

  if (navigator.doNotTrack === '1') return false;

  return true;
}

function shouldTrackInternalEvent(eventKey: string): boolean {
  const now = Date.now();
  const lastTracked = recentEvents.get(eventKey);

  if (lastTracked && now - lastTracked < DEDUP_WINDOW_MS) {
    return false;
  }

  recentEvents.set(eventKey, now);

  if (recentEvents.size > 100) {
    const oldestKey = recentEvents.keys().next().value;
    recentEvents.delete(oldestKey);
  }

  return true;
}

async function trackInternalEvent(eventName: string, params: Record<string, any> = {}) {
  if (!SUPABASE_URL) return;

  const eventKey = `${eventName}-${params.listing_id || ''}-${params.source || ''}`;

  if (!shouldTrackInternalEvent(eventKey)) {
    return;
  }

  try {
    const endpoint = `${SUPABASE_URL}/functions/v1/track-analytics-event`;

    const payload = {
      event_name: eventName,
      listing_id: params.listing_id || params.listingId || null,
      category: params.category || null,
      location: params.location || null,
      source: params.source || null,
      user_type: params.user_type || 'anon',
      metadata: params.metadata || null,
    };

    fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }).catch(err => {
      if (isDevelopment) {
        console.warn('[Internal Analytics] Failed to track event:', err);
      }
    });
  } catch (error) {
    if (isDevelopment) {
      console.error('[Internal Analytics] Error:', error);
    }
  }
}

function gtag(...args: any[]) {
  if (!isAnalyticsEnabled()) {
    if (isDevelopment) {
      console.log('[Analytics - Dev Mode]', ...args);
    }
    return;
  }

  if (typeof window.gtag === 'function') {
    window.gtag(...args);
  }
}

export function initGA() {
  if (!isAnalyticsEnabled()) {
    console.log('[Analytics] Disabled in development mode');
    return;
  }

  if (typeof window.gtag !== 'undefined') {
    console.log('[Analytics] Already initialized');
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function() {
    window.dataLayer!.push(arguments);
  };

  gtag('js', new Date());
  gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false,
    anonymize_ip: true,
  });

  console.log('[Analytics] Initialized');
}

export function trackPageView(path: string, title?: string) {
  const params = {
    page_path: path,
    page_title: title || document.title,
  };

  gtag('event', 'page_view', params);
  trackInternalEvent('page_view', params);
}

export function trackListingView(params: {
  listingId: string;
  category: string;
  location?: string;
}) {
  const eventParams = {
    listing_id: params.listingId,
    category: params.category,
    location: params.location || 'unknown',
  };

  gtag('event', 'listing_view', eventParams);
  trackInternalEvent('listing_view', eventParams);
}

export function trackContactSellerClick(params: {
  listingId: string;
  category: string;
  sellerVerified: boolean;
}) {
  const eventParams = {
    listing_id: params.listingId,
    category: params.category,
    seller_verified: params.sellerVerified,
    metadata: { seller_verified: params.sellerVerified },
  };

  gtag('event', 'contact_seller_click', eventParams);
  trackInternalEvent('contact_seller_click', eventParams);
}

export function trackListingCreate(params: {
  category: string;
}) {
  const eventParams = {
    category: params.category,
  };

  gtag('event', 'listing_create', eventParams);
  trackInternalEvent('listing_create', eventParams);
}

export function trackReportListing(params: {
  listingId: string;
  reason: string;
}) {
  const eventParams = {
    listing_id: params.listingId,
    metadata: { reason: params.reason },
  };

  gtag('event', 'report_listing', {
    listing_id: params.listingId,
    reason: params.reason,
  });
  trackInternalEvent('report_listing', eventParams);
}

export function trackWhatsAppSupportClick(params: {
  source: 'help_page' | 'pay_notice' | 'footer' | 'floating_button';
}) {
  const eventParams = {
    source: params.source,
  };

  gtag('event', 'whatsapp_support_click', eventParams);
  trackInternalEvent('whatsapp_support_click', eventParams);
}

export function trackTrustPointPayNoticeView() {
  const eventParams = {
    timestamp: new Date().toISOString(),
  };

  gtag('event', 'trustpoint_pay_notice_view', eventParams);
  trackInternalEvent('trustpoint_pay_notice_view', {});
}

export function trackEvent(eventName: string, params?: Record<string, any>) {
  if (!isAnalyticsEnabled()) return;

  gtag('event', eventName, params);
}

export { GA_MEASUREMENT_ID };
