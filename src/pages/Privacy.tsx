import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Lock,
  Eye,
  Users,
  CreditCard,
  FileText,
  Bell,
  Globe,
  Mail,
  ChevronRight,
  Printer,
  AlertCircle
} from 'lucide-react';

export function Privacy() {
  const [activeSection, setActiveSection] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const lastUpdated = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const sections = [
    { id: 'about', title: 'About This Policy', icon: FileText },
    { id: 'collection', title: 'Information We Collect', icon: Eye },
    { id: 'usage', title: 'How We Use Your Information', icon: Shield },
    { id: 'trustpoint-pay', title: 'TrustPoint Pay & Payments', icon: CreditCard },
    { id: 'sharing', title: 'Sharing of Information', icon: Users },
    { id: 'cookies', title: 'Cookies & Tracking', icon: Globe },
    { id: 'retention', title: 'Data Retention', icon: FileText },
    { id: 'security', title: 'Security', icon: Lock },
    { id: 'your-rights', title: 'Your Rights & Choices', icon: Shield },
    { id: 'children', title: "Children's Privacy", icon: Users },
    { id: 'international', title: 'International Transfers', icon: Globe },
    { id: 'changes', title: 'Changes to This Policy', icon: Bell },
    { id: 'contact', title: 'Contact Us', icon: Mail }
  ];

  useEffect(() => {
    const handleScroll = () => {
      const sectionElements = sections.map(s => document.getElementById(s.id));
      const scrollPosition = window.scrollY + 150;

      for (let i = sectionElements.length - 1; i >= 0; i--) {
        const element = sectionElements[i];
        if (element && element.offsetTop <= scrollPosition) {
          setActiveSection(sections[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const offsetTop = element.offsetTop - 80;
      window.scrollTo({ top: offsetTop, behavior: 'smooth' });
      setIsMobileMenuOpen(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-brand-navy-600 to-brand-teal-600 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold mb-3">Privacy Policy</h1>
              <p className="text-lg sm:text-xl text-brand-navy-100 mb-2">
                How TrustPoint collects, uses, and protects your information
              </p>
              <p className="text-sm text-brand-navy-200">
                Last updated: {lastUpdated}
              </p>
            </div>
            <button
              onClick={handlePrint}
              className="hidden sm:flex items-center space-x-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition mt-4 sm:mt-0"
            >
              <Printer className="h-4 w-4" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          <aside className="lg:col-span-1 mb-8 lg:mb-0">
            <div className="lg:sticky lg:top-24">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden w-full bg-white rounded-lg shadow-sm p-4 flex items-center justify-between mb-4"
              >
                <span className="font-semibold">Table of Contents</span>
                <ChevronRight className={`h-5 w-5 transition-transform ${isMobileMenuOpen ? 'rotate-90' : ''}`} />
              </button>

              <nav className={`bg-white rounded-lg shadow-sm p-4 ${isMobileMenuOpen ? 'block' : 'hidden lg:block'}`}>
                <h2 className="font-semibold text-sm text-gray-500 uppercase mb-3">Contents</h2>
                <ul className="space-y-2">
                  {sections.map((section) => {
                    const Icon = section.icon;
                    return (
                      <li key={section.id}>
                        <button
                          onClick={() => scrollToSection(section.id)}
                          className={`w-full text-left px-3 py-2 rounded-lg flex items-center space-x-2 text-sm transition ${
                            activeSection === section.id
                              ? 'bg-brand-gold-100 text-brand-gold-700 font-medium'
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          <Icon className="h-4 w-4 flex-shrink-0" />
                          <span className="flex-1">{section.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </aside>

          <main className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-6 sm:p-8 space-y-8">
                <div className="bg-brand-navy-50 border-l-4 border-brand-navy-600 p-4 rounded">
                  <div className="flex items-start">
                    <AlertCircle className="h-5 w-5 text-brand-navy-600 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-brand-navy-900 mb-1">Important Security Notice</h3>
                      <p className="text-sm text-brand-navy-800">
                        TrustPoint will <strong>NEVER</strong> ask for your Mobile Money PIN or OTP.
                        Keep these codes private at all times.
                      </p>
                    </div>
                  </div>
                </div>

                <section id="about">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <FileText className="h-6 w-6 text-brand-gold-500 mr-3" />
                    About This Policy
                  </h2>
                  <div className="prose max-w-none text-gray-600 space-y-3">
                    <p>
                      Welcome to TrustPoint. We are a Ghanaian online marketplace that connects verified
                      importers and sellers with buyers across Ghana. This Privacy Policy explains how we
                      collect, use, protect, and share your personal information when you use our platform.
                    </p>
                    <p>
                      By using TrustPoint, you agree to the practices described in this policy. If you do
                      not agree, please do not use our services.
                    </p>
                    <p className="font-medium text-gray-900">
                      TrustPoint is operated by TrustPoint Ghana Ltd, a company registered in Ghana.
                    </p>
                  </div>
                </section>

                <section id="collection">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Eye className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Information We Collect
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>We collect information to provide you with a safe and reliable marketplace experience:</p>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Account Information</h3>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Full name</li>
                        <li>Phone number</li>
                        <li>Email address</li>
                        <li>Password (encrypted)</li>
                      </ul>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Profile Information</h3>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Profile photo</li>
                        <li>Location (city/region)</li>
                        <li>Verification documents (for verified sellers/importers)</li>
                      </ul>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Marketplace Activity</h3>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Listings you create</li>
                        <li>Items you browse or save</li>
                        <li>Messages you send and receive</li>
                        <li>Orders and transaction history</li>
                        <li>Reviews and ratings</li>
                      </ul>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Payment Information</h3>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Transaction references</li>
                        <li>Payment status</li>
                        <li>Mobile Money operator details</li>
                        <li><strong>Note:</strong> We NEVER store your Mobile Money PIN or card details</li>
                      </ul>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Device & Usage Data</h3>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>IP address</li>
                        <li>Browser type and version</li>
                        <li>Device information</li>
                        <li>Pages visited and features used</li>
                        <li>Cookies and similar technologies</li>
                      </ul>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Support & Safety Data</h3>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Support tickets and correspondence</li>
                        <li>Listing reports (fraud, scams, safety concerns)</li>
                        <li>Dispute information</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <section id="usage">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Shield className="h-6 w-6 text-brand-gold-500 mr-3" />
                    How We Use Your Information
                  </h2>
                  <div className="space-y-3 text-gray-600">
                    <p>We use your information to:</p>

                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Provide and improve our services:</strong> Create your account, display
                        listings, process transactions, and enhance platform features</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Secure transactions:</strong> Prevent fraud, scams, and unauthorized
                        activity; verify user identity; process secure payments through TrustPoint Pay</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Customer support:</strong> Respond to your questions, resolve disputes,
                        and handle support tickets</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Send notifications:</strong> Order updates, account alerts, security
                        notifications, and important service announcements</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Legal compliance:</strong> Meet legal obligations, enforce our Terms of
                        Service, and cooperate with law enforcement when required</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Analytics:</strong> Understand how users interact with TrustPoint to
                        improve user experience and platform performance</span>
                      </li>
                    </ul>
                  </div>
                </section>

                <section id="trustpoint-pay">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <CreditCard className="h-6 w-6 text-brand-gold-500 mr-3" />
                    TrustPoint Pay & Secure Payments
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>
                      TrustPoint Pay is our secure payment escrow service that protects both buyers and sellers
                      during transactions.
                    </p>

                    <div className="bg-brand-teal-50 border-l-4 border-brand-teal-500 p-4 rounded">
                      <h3 className="font-semibold text-brand-teal-900 mb-2">How It Works</h3>
                      <ol className="list-decimal list-inside space-y-1 text-sm text-brand-teal-800">
                        <li>Buyer pays through TrustPoint using Mobile Money or card</li>
                        <li>We hold the payment securely (escrow)</li>
                        <li>Seller ships the item to the buyer</li>
                        <li>Buyer receives and confirms the item is as described</li>
                        <li>We release payment to the seller</li>
                      </ol>
                    </div>

                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                      <h3 className="font-semibold text-red-900 mb-2">Critical Security Information</h3>
                      <ul className="space-y-1 text-sm text-red-800">
                        <li className="flex items-start">
                          <Lock className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
                          <span>TrustPoint will <strong>NEVER</strong> ask for your Mobile Money PIN</span>
                        </li>
                        <li className="flex items-start">
                          <Lock className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
                          <span>TrustPoint will <strong>NEVER</strong> ask for your OTP (One-Time Password)</span>
                        </li>
                        <li className="flex items-start">
                          <Lock className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
                          <span>Never share these codes with anyone claiming to be from TrustPoint</span>
                        </li>
                      </ul>
                    </div>

                    <h3 className="font-semibold text-gray-900">What We Process</h3>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Transaction amount and currency</li>
                      <li>Payment method (Mobile Money, card)</li>
                      <li>Transaction reference numbers</li>
                      <li>Payment status (pending, completed, failed, refunded)</li>
                      <li>Audit logs for security and dispute resolution</li>
                    </ul>

                    <p className="text-sm">
                      <strong>Fee Information:</strong> Small service fees apply to TrustPoint Pay transactions.
                      All fees are clearly displayed before you complete a payment. We maintain records of
                      all transactions for accounting and legal purposes.
                    </p>
                  </div>
                </section>

                <section id="sharing">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Users className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Sharing of Information
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>We share your information only in these specific circumstances:</p>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">With Other Users</h3>
                      <p className="text-sm mb-2">
                        When you buy or sell on TrustPoint, certain information is visible to facilitate the transaction:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Your name and profile photo</li>
                        <li>Your contact information (for delivery and communication)</li>
                        <li>Your verification status</li>
                        <li>Public listings and reviews</li>
                      </ul>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">With Service Providers</h3>
                      <p className="text-sm mb-2">
                        We work with trusted third parties who help us run TrustPoint:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>Payment processors (Mobile Money aggregators, card payment gateways)</li>
                        <li>Cloud hosting services</li>
                        <li>Analytics providers</li>
                        <li>Customer support tools</li>
                        <li>Email and SMS notification services</li>
                      </ul>
                      <p className="text-sm mt-2">
                        These providers are bound by confidentiality agreements and can only use your data
                        to provide services to TrustPoint.
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Legal Requests & Law Enforcement</h3>
                      <p className="text-sm">
                        We may disclose your information when required by law, or to protect the rights,
                        property, or safety of TrustPoint, our users, or the public. This includes responding
                        to court orders, government investigations, or preventing fraud and illegal activity.
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Business Transfers</h3>
                      <p className="text-sm">
                        If TrustPoint is involved in a merger, acquisition, or sale of assets, your information
                        may be transferred. We will notify you before your information becomes subject to a
                        different privacy policy.
                      </p>
                    </div>
                  </div>
                </section>

                <section id="cookies">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Globe className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Cookies & Tracking
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>
                      TrustPoint uses cookies and similar technologies to improve your experience and understand
                      how you use our platform.
                    </p>

                    <h3 className="font-semibold text-gray-900">Types of Cookies We Use</h3>

                    <div className="space-y-3">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 text-sm mb-1">Essential Cookies</h4>
                        <p className="text-sm">
                          Required for the platform to function. These remember your login session, shopping
                          preferences, and security settings. You cannot disable these.
                        </p>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 text-sm mb-1">Analytics Cookies</h4>
                        <p className="text-sm">
                          Help us understand how users navigate TrustPoint, which features are popular, and
                          where improvements are needed. These are optional.
                        </p>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 text-sm mb-1">Marketing Cookies</h4>
                        <p className="text-sm">
                          Track your activity to show relevant ads and measure campaign effectiveness. These
                          are optional.
                        </p>
                      </div>
                    </div>

                    <h3 className="font-semibold text-gray-900">How to Control Cookies</h3>
                    <p className="text-sm">
                      You can control cookies through your browser settings. Most browsers allow you to:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>View and delete cookies</li>
                      <li>Block third-party cookies</li>
                      <li>Block all cookies (may affect functionality)</li>
                      <li>Receive notifications when cookies are set</li>
                    </ul>
                    <p className="text-sm mt-2">
                      Visit your browser's help section for instructions: Chrome, Safari, Firefox, or Edge.
                    </p>
                  </div>
                </section>

                <section id="retention">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <FileText className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Data Retention
                  </h2>
                  <div className="space-y-3 text-gray-600">
                    <p>
                      We keep your information only as long as necessary to provide our services and comply
                      with legal obligations.
                    </p>

                    <h3 className="font-semibold text-gray-900">How Long We Keep Data</h3>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Active accounts:</strong> We keep your data while your account is active</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Closed accounts:</strong> Some data (transactions, disputes) is retained
                        for 7 years for legal, tax, and fraud prevention purposes</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Listings:</strong> Public listings remain visible until you delete them
                        or your account is closed</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Transaction logs:</strong> Kept for up to 7 years for accounting and
                        legal compliance</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Support tickets:</strong> Kept for 3 years after resolution</span>
                      </li>
                    </ul>

                    <p className="text-sm">
                      When we no longer need your data, we securely delete or anonymize it.
                    </p>
                  </div>
                </section>

                <section id="security">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Lock className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Security
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>
                      We take security seriously and use industry-standard measures to protect your information:
                    </p>

                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Encryption:</strong> Your data is encrypted in transit (HTTPS/TLS) and
                        at rest</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Access controls:</strong> Only authorized staff can access sensitive data,
                        and all access is logged</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Secure infrastructure:</strong> We use trusted cloud providers with
                        robust security certifications</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span><strong>Regular security audits:</strong> We monitor for vulnerabilities and
                        update our systems regularly</span>
                      </li>
                    </ul>

                    <div className="bg-brand-navy-50 border-l-4 border-brand-navy-600 p-4 rounded">
                      <h3 className="font-semibold text-brand-navy-900 mb-2">Your Role in Security</h3>
                      <p className="text-sm text-brand-navy-800 mb-2">
                        Security is a shared responsibility. Here's what you can do:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-sm text-brand-navy-800">
                        <li>Use a strong, unique password for your TrustPoint account</li>
                        <li>Never share your password, PIN, or OTP with anyone</li>
                        <li>Log out when using shared or public devices</li>
                        <li>Report suspicious activity immediately</li>
                        <li>Keep your contact information up to date for security alerts</li>
                      </ul>
                    </div>

                    <p className="text-sm">
                      While we implement strong security measures, no system is 100% secure. If you believe
                      your account has been compromised, contact us immediately at{' '}
                      <a href="mailto:security@trustpoint.gh" className="text-brand-gold-600 hover:underline">
                        security@trustpoint.gh
                      </a>
                    </p>
                  </div>
                </section>

                <section id="your-rights">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Shield className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Your Rights & Choices
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>
                      You have control over your personal information. Here are your rights:
                    </p>

                    <div className="space-y-3">
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="font-semibold text-gray-900 mb-2">Access Your Data</h3>
                        <p className="text-sm">
                          You can view and download your account information, listings, and transaction history
                          by logging into your profile.
                        </p>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="font-semibold text-gray-900 mb-2">Update Your Profile</h3>
                        <p className="text-sm">
                          Go to Profile → Edit Profile to update your name, phone, location, and other details
                          at any time.
                        </p>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="font-semibold text-gray-900 mb-2">Delete Your Account</h3>
                        <p className="text-sm">
                          Go to Profile → Account Settings → Delete Account. This is permanent and will remove
                          your listings, messages, and profile. Note: Some transaction records may be retained
                          for legal compliance.
                        </p>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="font-semibold text-gray-900 mb-2">Marketing Opt-Out</h3>
                        <p className="text-sm">
                          You can unsubscribe from promotional emails by clicking "Unsubscribe" at the bottom
                          of any marketing email. You will still receive essential transactional notifications
                          (order updates, security alerts).
                        </p>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-4">
                        <h3 className="font-semibold text-gray-900 mb-2">Request Data Correction or Deletion</h3>
                        <p className="text-sm">
                          If you believe your data is inaccurate or you want us to delete specific information,
                          contact our support team with your request.
                        </p>
                      </div>
                    </div>

                    <p className="text-sm">
                      To exercise any of these rights or ask questions about your data, contact us at{' '}
                      <a href="mailto:privacy@trustpoint.gh" className="text-brand-gold-600 hover:underline">
                        privacy@trustpoint.gh
                      </a>
                    </p>
                  </div>
                </section>

                <section id="children">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Users className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Children's Privacy
                  </h2>
                  <div className="space-y-3 text-gray-600">
                    <p>
                      TrustPoint is not intended for children under the age of 18. We do not knowingly collect
                      personal information from minors.
                    </p>
                    <p>
                      If you are under 18, you may only use TrustPoint with the supervision and consent of a
                      parent or legal guardian. Parents should monitor their children's online activities.
                    </p>
                    <p>
                      If we discover that we have collected information from a child under 18 without proper
                      parental consent, we will delete that information immediately. If you believe we have
                      information about a child, please contact us.
                    </p>
                  </div>
                </section>

                <section id="international">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Globe className="h-6 w-6 text-brand-gold-500 mr-3" />
                    International Transfers
                  </h2>
                  <div className="space-y-3 text-gray-600">
                    <p>
                      TrustPoint is based in Ghana and primarily serves Ghanaian users. However, we use cloud
                      services and technology providers that may process data outside of Ghana.
                    </p>
                    <p>
                      When your information is transferred internationally, we ensure it is protected by:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Using service providers with strong privacy and security commitments</li>
                      <li>Implementing contractual safeguards that require data protection</li>
                      <li>Ensuring compliance with applicable data protection laws</li>
                    </ul>
                    <p>
                      Our cloud infrastructure partners include providers that comply with international
                      security standards such as ISO 27001 and SOC 2.
                    </p>
                  </div>
                </section>

                <section id="changes">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Bell className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Changes to This Policy
                  </h2>
                  <div className="space-y-3 text-gray-600">
                    <p>
                      We may update this Privacy Policy from time to time to reflect changes in our practices,
                      technology, legal requirements, or other factors.
                    </p>
                    <p>
                      When we make significant changes, we will notify you by:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Email notification to your registered email address</li>
                      <li>A prominent notice on the TrustPoint platform</li>
                      <li>Updating the "Last Updated" date at the top of this policy</li>
                    </ul>
                    <p>
                      We encourage you to review this Privacy Policy periodically. Your continued use of
                      TrustPoint after changes are posted constitutes your acceptance of the updated policy.
                    </p>
                  </div>
                </section>

                <section id="contact">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Mail className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Contact Us
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>
                      If you have questions, concerns, or requests regarding this Privacy Policy or how we
                      handle your personal information, please contact us:
                    </p>

                    <div className="bg-brand-navy-50 rounded-lg p-6 space-y-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                        <a href="mailto:privacy@trustpoint.gh" className="text-brand-gold-600 hover:underline">
                          privacy@trustpoint.gh
                        </a>
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">General Support</h3>
                        <a href="mailto:support@trustpoint.gh" className="text-brand-gold-600 hover:underline">
                          support@trustpoint.gh
                        </a>
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">WhatsApp</h3>
                        <a href="https://wa.me/233542224630?text=Hello%20TrustPoint%2C%20I%20need%20support" className="text-brand-gold-600 hover:underline" target="_blank" rel="noopener noreferrer">
                          +233 542 224 630
                        </a>
                      </div>

                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">Mailing Address</h3>
                        <p className="text-sm">
                          TrustPoint Ghana Ltd<br />
                          P.O. Box XXXXX<br />
                          Accra, Ghana
                        </p>
                      </div>
                    </div>

                    <div className="bg-brand-teal-50 border-l-4 border-brand-teal-500 p-4 rounded">
                      <p className="text-sm text-brand-teal-900">
                        <strong>Need more help?</strong> Visit our{' '}
                        <Link to="/help" className="text-brand-teal-700 hover:underline font-medium">
                          Help & Support Center
                        </Link>
                        {' '}for FAQs and to submit a support ticket.
                      </p>
                    </div>
                  </div>
                </section>

                <div className="border-t pt-6 mt-8">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <p className="text-sm text-gray-500">
                      Last updated: {lastUpdated}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Link
                        to="/trust"
                        className="text-sm text-brand-gold-600 hover:text-brand-gold-700 font-medium"
                      >
                        Trust & Safety
                      </Link>
                      <Link
                        to="/help"
                        className="text-sm text-brand-gold-600 hover:text-brand-gold-700 font-medium"
                      >
                        Help Center
                      </Link>
                      <Link
                        to="/"
                        className="text-sm text-brand-gold-600 hover:text-brand-gold-700 font-medium"
                      >
                        Back to Home
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
