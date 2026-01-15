import { Link } from 'react-router-dom';
import { Facebook, Instagram, MessageCircle, CreditCard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { WHATSAPP_SUPPORT_LINK } from '../config/features';
import { trackWhatsAppSupportClick } from '../lib/analytics';

export function Footer() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <footer className="bg-brand-navy-950 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-8">
          <div>
            <h3 className="text-brand-gold-400 text-xl font-bold mb-4">TrustPoint</h3>
            <p className="text-sm text-gray-400 mb-4 leading-relaxed">
              Africa's first trust-powered business ecosystem. Buy, sell, save money, and grow safely — all in one place.
            </p>
            <Link
              to="/about"
              className="text-brand-teal-400 hover:text-brand-teal-300 text-sm font-medium inline-block transition"
            >
              Learn more about us →
            </Link>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Marketplace</h4>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/"
                  className="text-sm hover:text-white transition"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/search"
                  className="text-sm hover:text-white transition"
                >
                  Browse Listings
                </Link>
              </li>
              <li>
                <Link
                  to="/create-listing"
                  className="text-sm hover:text-white transition"
                >
                  Post a Listing
                </Link>
              </li>
              <li>
                <Link
                  to="/my-listings"
                  className="text-sm hover:text-white transition"
                >
                  My Listings
                </Link>
              </li>
              {isAdmin && (
                <li>
                  <Link
                    to="/admin/dashboard"
                    className="text-sm hover:text-white transition text-brand-gold-400"
                  >
                    Admin Dashboard
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Support & Legal</h4>
            <ul className="space-y-3">
              <li>
                <Link
                  to="/about"
                  className="text-sm hover:text-white transition"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/trust"
                  className="text-sm hover:text-white transition"
                >
                  How Trust Works
                </Link>
              </li>
              <li>
                <Link
                  to="/help"
                  className="text-sm hover:text-white transition"
                >
                  Help & Support
                </Link>
              </li>
              <li>
                <Link
                  to="/help#safety"
                  className="text-sm hover:text-white transition"
                >
                  Report a Listing
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-sm hover:text-white transition"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-sm hover:text-white transition"
                >
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Payments</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <CreditCard className="h-4 w-4 text-brand-teal-400" />
                <span>TrustPoint Pay</span>
                <span className="px-2 py-0.5 text-xs font-medium bg-teal-900 text-teal-300 border border-teal-700 rounded-full">
                  Coming Soon
                </span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                Secure escrow payments launching soon. For now, meet in safe public places and pay only after inspection.
              </p>
              <a
                href={WHATSAPP_SUPPORT_LINK}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackWhatsAppSupportClick({ source: 'footer' })}
                className="inline-flex items-center gap-2 text-xs text-brand-teal-400 hover:text-brand-teal-300 transition font-medium"
              >
                <MessageCircle className="h-3 w-3" />
                Questions? Chat with us
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Contact & Social</h4>
            <div className="space-y-3 mb-6">
              <p className="text-sm">
                <span className="text-gray-400">Email:</span>
                <br />
                <a
                  href="mailto:support@trustpoint.gh"
                  className="hover:text-white transition"
                >
                  support@trustpoint.gh
                </a>
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-400 mb-3">Follow us:</p>
              <div className="flex gap-4">
                <a
                  href={WHATSAPP_SUPPORT_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppSupportClick({ source: 'footer' })}
                  className="text-gray-400 hover:text-brand-teal-400 transition"
                  aria-label="WhatsApp Support"
                >
                  <MessageCircle className="h-6 w-6" />
                </a>
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-blue-400 transition"
                  aria-label="Facebook"
                >
                  <Facebook className="h-6 w-6" />
                </a>
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-pink-400 transition"
                  aria-label="Instagram"
                >
                  <Instagram className="h-6 w-6" />
                </a>
                <a
                  href="https://tiktok.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-white transition"
                  aria-label="TikTok"
                >
                  <svg
                    className="h-6 w-6"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <div className="text-center mb-4">
            <p className="text-brand-gold-400 font-semibold text-lg">
              TrustPoint™ — Buy. Sell. Save. Grow.
            </p>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
            <p>© 2025 TrustPoint. All rights reserved.</p>
            <p className="flex items-center gap-2">
              Built for Ghana
              <span className="text-lg" role="img" aria-label="Ghana flag">
                🇬🇭
              </span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
