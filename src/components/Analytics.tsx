import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { initGA, trackPageView, isAnalyticsEnabled, GA_MEASUREMENT_ID } from '../lib/analytics';

export function Analytics() {
  const location = useLocation();

  useEffect(() => {
    if (!isAnalyticsEnabled() || !GA_MEASUREMENT_ID) {
      return;
    }

    const existingScript = document.querySelector(`script[src*="googletagmanager.com/gtag/js"]`);
    if (existingScript) {
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;

    script.onload = () => {
      initGA();
    };

    script.onerror = () => {
      console.warn('[Analytics] Failed to load Google Analytics script');
    };

    document.head.appendChild(script);

    return () => {
      const scriptToRemove = document.querySelector(`script[src*="googletagmanager.com/gtag/js"]`);
      if (scriptToRemove) {
        scriptToRemove.remove();
      }
    };
  }, []);

  useEffect(() => {
    if (!isAnalyticsEnabled()) return;

    const path = location.pathname + location.search;

    const timeout = setTimeout(() => {
      trackPageView(path);
    }, 100);

    return () => clearTimeout(timeout);
  }, [location]);

  return null;
}
