import { Link } from 'react-router-dom';
import {
  Shield,
  CheckCircle,
  Lock,
  Truck,
  PiggyBank,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Users,
  Star
} from 'lucide-react';
import { WelcomeInfoModal } from '../components/WelcomeInfoModal';
import FirstTimeBuyerModal from '../components/FirstTimeBuyerModal';
import { SEO } from '../components/SEO';
import { useState, useEffect } from 'react';
import { getOrganizationSchema } from '../lib/structuredData';

const WELCOME_MODAL_KEY = 'trustmarket_welcome_modal_seen';

interface FeatureCard {
  icon: React.ReactNode;
  title: string;
  description: string;
  badge?: string;
  link?: string;
}

export function Home() {
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);

  useEffect(() => {
    const hasSeenModal = localStorage.getItem(WELCOME_MODAL_KEY);
    if (!hasSeenModal) {
      setShowWelcomeModal(true);
    }
  }, []);

  const handleCloseWelcomeModal = () => {
    localStorage.setItem(WELCOME_MODAL_KEY, 'true');
    setShowWelcomeModal(false);
  };

  const features: FeatureCard[] = [
    {
      icon: <Star className="h-8 w-8 text-brand-navy-600" />,
      title: 'TrustScore™',
      description: 'Know who to trust before you buy. A live rating built from real activity — not fake reviews.',
      link: '/trust'
    },
    {
      icon: <CheckCircle className="h-8 w-8 text-brand-teal-600" />,
      title: 'TrustVerify™',
      description: 'Verified by phone, community, and business checks — so you deal with real people.',
    },
    {
      icon: <Lock className="h-8 w-8 text-brand-gold-500" />,
      title: 'TrustPoint Pay™',
      description: 'Money held safely until you confirm the deal. No fear. No scams.',
      badge: 'Coming Soon'
    },
    {
      icon: <Truck className="h-8 w-8 text-brand-navy-600" />,
      title: 'TrustDeliver™',
      description: 'Know how your item will reach you: pickup, seller delivery, and partners (coming soon).',
    },
    {
      icon: <PiggyBank className="h-8 w-8 text-brand-teal-600" />,
      title: 'TrustSave™',
      description: 'Save towards what you want to buy. Turn daily savings into real purchases.',
    },
    {
      icon: <AlertTriangle className="h-8 w-8 text-red-600" />,
      title: 'ScamShield™',
      description: 'Detects and blocks suspicious sellers and fake listings. Safety comes first.',
    },
    {
      icon: <TrendingUp className="h-8 w-8 text-brand-gold-500" />,
      title: 'TrustGrow™',
      description: 'Seller tools to grow: views, messages, best prices, best selling times.',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <SEO
        title="TrustPoint – Buy, Sell, Save & Grow Safely"
        description="TrustPoint is a trust-powered ecosystem helping people trade, save money, and grow safely. Marketplace | Savings Club | TrustPoint Pay (Coming Soon)."
        canonical="/"
        structuredData={getOrganizationSchema()}
      />
      <WelcomeInfoModal isOpen={showWelcomeModal} onClose={handleCloseWelcomeModal} />
      <FirstTimeBuyerModal />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-brand-navy-600 via-brand-navy-700 to-brand-navy-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Buy. Sell. Save. Grow.
              <br />
              <span className="text-brand-gold-400">Powered by Trust.</span>
            </h1>
            <p className="text-lg sm:text-xl md:text-2xl text-gray-200 mb-8 sm:mb-10 leading-relaxed max-w-3xl mx-auto">
              TrustPoint is Africa's first trust-powered business ecosystem — helping people trade, save money, and grow safely.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                to="/create-listing"
                className="w-full sm:w-auto px-8 py-4 bg-brand-gold-500 hover:bg-brand-gold-600 text-brand-navy-900 font-semibold rounded-lg transition shadow-lg hover:shadow-xl text-center"
              >
                Start Selling
              </Link>
              <Link
                to="/search"
                className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-gray-100 text-brand-navy-900 font-semibold rounded-lg transition shadow-lg hover:shadow-xl text-center"
              >
                Explore Marketplace
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* What is TrustPoint */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-brand-navy-900 mb-6 text-center">
              What is TrustPoint?
            </h2>
            <div className="text-base sm:text-lg text-gray-700 leading-relaxed space-y-4">
              <p>
                TrustPoint is not just a marketplace.
              </p>
              <p>
                It is a complete financial and business ecosystem built for real people:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Traders</li>
                <li>Market women</li>
                <li>Small businesses</li>
                <li>Hustlers</li>
                <li>Online sellers</li>
              </ul>
              <p className="font-semibold text-brand-navy-900 pt-4">
                We combine: A marketplace, a savings system, and a secure payment layer — all in one place.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why TrustPoint Exists */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-brand-navy-900 mb-6 text-center">
              Why TrustPoint Exists
            </h2>
            <div className="text-base sm:text-lg text-gray-700 leading-relaxed space-y-4">
              <p>
                In Africa, the biggest problem in business is trust.
              </p>
              <p>
                People fear: <span className="font-semibold">Fake sellers, losing money, scams, no protection.</span>
              </p>
              <p className="text-brand-teal-700 font-semibold text-lg sm:text-xl pt-4">
                TrustPoint fixes this by putting trust at the center of every transaction.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* The TrustPoint Ecosystem */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-brand-navy-900 mb-4 text-center">
            The TrustPoint Ecosystem
          </h2>
          <p className="text-center text-gray-600 mb-10 sm:mb-12 max-w-2xl mx-auto">
            Seven powerful tools working together to protect you, grow your business, and build trust.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 relative group"
              >
                {feature.badge && (
                  <span className="absolute top-4 right-4 px-3 py-1 bg-brand-gold-100 text-brand-gold-700 text-xs font-semibold rounded-full">
                    {feature.badge}
                  </span>
                )}
                <div className="mb-4 transform group-hover:scale-110 transition-transform duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-brand-navy-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
                {feature.link && (
                  <Link
                    to={feature.link}
                    className="mt-4 inline-flex items-center text-brand-teal-600 hover:text-brand-teal-700 font-medium text-sm"
                  >
                    Learn more
                    <ArrowRight className="ml-1 h-4 w-4" />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Who TrustPoint is For */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-brand-navy-900 mb-8 text-center">
              Who TrustPoint is For
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Users className="h-6 w-6 text-brand-teal-600 flex-shrink-0 mt-1" />
                <p className="text-gray-700 text-base sm:text-lg">
                  Buyers who want to shop safely
                </p>
              </div>
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <Shield className="h-6 w-6 text-brand-navy-600 flex-shrink-0 mt-1" />
                <p className="text-gray-700 text-base sm:text-lg">
                  Sellers who want serious customers
                </p>
              </div>
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <PiggyBank className="h-6 w-6 text-brand-gold-500 flex-shrink-0 mt-1" />
                <p className="text-gray-700 text-base sm:text-lg">
                  People who want to save money
                </p>
              </div>
              <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
                <TrendingUp className="h-6 w-6 text-brand-teal-600 flex-shrink-0 mt-1" />
                <p className="text-gray-700 text-base sm:text-lg">
                  Businesses that want to grow
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why People Trust TrustPoint */}
      <section className="py-12 sm:py-16 lg:py-20 bg-brand-navy-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-brand-navy-900 mb-8 text-center">
              Why People Trust TrustPoint
            </h2>
            <div className="space-y-4">
              {[
                { icon: <CheckCircle className="h-6 w-6 text-brand-teal-600" />, text: 'Real seller verification' },
                { icon: <Users className="h-6 w-6 text-brand-navy-600" />, text: 'Community-powered trust' },
                { icon: <Shield className="h-6 w-6 text-brand-teal-600" />, text: 'Secure messaging' },
                { icon: <AlertTriangle className="h-6 w-6 text-red-600" />, text: 'Reporting & protection' },
                { icon: <Lock className="h-6 w-6 text-brand-gold-500" />, text: 'Coming escrow payments' },
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm">
                  {item.icon}
                  <p className="text-gray-700 text-base sm:text-lg font-medium">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-br from-brand-teal-600 via-brand-teal-700 to-brand-navy-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-6">
            Join Africa's most trusted marketplace ecosystem.
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
            <Link
              to="/register"
              className="w-full sm:w-auto px-8 py-4 bg-brand-gold-500 hover:bg-brand-gold-600 text-brand-navy-900 font-semibold rounded-lg transition shadow-lg hover:shadow-xl text-center"
            >
              Create Free Account
            </Link>
            <Link
              to="/search"
              className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-gray-100 text-brand-navy-900 font-semibold rounded-lg transition shadow-lg hover:shadow-xl text-center"
            >
              Start Buying & Selling
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
