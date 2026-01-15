import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Scale,
  Users,
  Store,
  CreditCard,
  AlertTriangle,
  FileText,
  Bell,
  Mail,
  ChevronRight,
  Printer,
  AlertCircle,
  Ban,
  ShoppingBag,
  UserCheck
} from 'lucide-react';

export function Terms() {
  const [activeSection, setActiveSection] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const lastUpdated = new Date().toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const sections = [
    { id: 'introduction', title: 'Introduction', icon: FileText },
    { id: 'eligibility', title: 'Eligibility', icon: UserCheck },
    { id: 'accounts', title: 'User Accounts', icon: Users },
    { id: 'marketplace', title: 'Marketplace Rules', icon: Store },
    { id: 'buying', title: 'Buying on TrustPoint', icon: ShoppingBag },
    { id: 'selling', title: 'Selling on TrustPoint', icon: Store },
    { id: 'trustpoint-pay', title: 'TrustPoint Pay (Escrow)', icon: CreditCard },
    { id: 'disputes', title: 'Disputes & Reporting', icon: AlertTriangle },
    { id: 'fees', title: 'Fees & Charges', icon: CreditCard },
    { id: 'conduct', title: 'User Conduct', icon: Ban },
    { id: 'intellectual-property', title: 'Intellectual Property', icon: FileText },
    { id: 'privacy', title: 'Privacy', icon: Shield },
    { id: 'liability', title: 'Limitation of Liability', icon: Scale },
    { id: 'termination', title: 'Termination', icon: AlertCircle },
    { id: 'changes', title: 'Changes to Terms', icon: Bell },
    { id: 'governing-law', title: 'Governing Law', icon: Scale },
    { id: 'contact', title: 'Contact Information', icon: Mail }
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
              <h1 className="text-3xl sm:text-4xl font-bold mb-3">Terms & Conditions</h1>
              <p className="text-lg sm:text-xl text-brand-navy-100 mb-2">
                Rules for using TrustPoint safely and responsibly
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
                      <h3 className="font-semibold text-brand-navy-900 mb-1">Please Read Carefully</h3>
                      <p className="text-sm text-brand-navy-800">
                        By using TrustPoint, you agree to these Terms & Conditions. If you do not agree,
                        please do not use our platform.
                      </p>
                    </div>
                  </div>
                </div>

                <section id="introduction">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <FileText className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Introduction
                  </h2>
                  <div className="prose max-w-none text-gray-600 space-y-3">
                    <p>
                      Welcome to TrustPoint, Ghana's trusted online marketplace for connecting verified importers
                      and sellers with buyers.
                    </p>
                    <p>
                      These Terms & Conditions govern your use of TrustPoint's platform, including our website,
                      mobile applications, and all services we provide. By accessing or using TrustPoint, you
                      agree to be bound by these Terms.
                    </p>
                    <p>
                      These Terms apply to:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Buyers browsing and purchasing items</li>
                      <li>Sellers posting listings and selling products</li>
                      <li>Visitors accessing our platform</li>
                      <li>Users of TrustPoint Pay (our secure payment service)</li>
                    </ul>
                    <p className="font-medium text-gray-900">
                      TrustPoint is operated by TrustPoint Ghana Ltd, a company registered in Ghana.
                    </p>
                  </div>
                </section>

                <section id="eligibility">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <UserCheck className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Eligibility
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>To use TrustPoint, you must meet the following requirements:</p>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Age Requirement</h3>
                      <p className="text-sm">
                        You must be at least 18 years old to create an account and use TrustPoint. By
                        registering, you confirm that you meet this age requirement.
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Accurate Information</h3>
                      <p className="text-sm">
                        You must provide accurate, complete, and up-to-date information during registration.
                        Providing false information may result in account suspension or termination.
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">One Account Per User</h3>
                      <p className="text-sm">
                        Each person may create only one TrustPoint account unless explicitly permitted by us.
                        Multiple accounts created to circumvent bans, fees, or other restrictions are prohibited.
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Legal Capacity</h3>
                      <p className="text-sm">
                        You must have the legal capacity to enter into binding contracts. If you are using
                        TrustPoint on behalf of a business, you represent that you have the authority to bind
                        that business to these Terms.
                      </p>
                    </div>
                  </div>
                </section>

                <section id="accounts">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Users className="h-6 w-6 text-brand-gold-500 mr-3" />
                    User Accounts
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <h3 className="font-semibold text-gray-900">Your Responsibility</h3>
                    <p>When you create a TrustPoint account, you are responsible for:</p>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Maintaining the security and confidentiality of your password</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>All activities that occur under your account</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Notifying us immediately of any unauthorized access or security breach</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Keeping your contact information current</span>
                      </li>
                    </ul>

                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                      <h3 className="font-semibold text-red-900 mb-2">Critical Security Rule</h3>
                      <p className="text-sm text-red-800 mb-2">
                        <strong>NEVER share your password, Mobile Money PIN, or OTP (One-Time Password) with anyone.</strong>
                      </p>
                      <p className="text-sm text-red-800">
                        TrustPoint staff will NEVER ask for these credentials. Anyone requesting them is a scammer.
                      </p>
                    </div>

                    <h3 className="font-semibold text-gray-900">Account Suspension or Termination</h3>
                    <p className="text-sm">
                      TrustPoint reserves the right to suspend or terminate your account at any time if you:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Violate these Terms & Conditions</li>
                      <li>Engage in fraudulent or illegal activity</li>
                      <li>Provide false or misleading information</li>
                      <li>Harass or abuse other users or TrustPoint staff</li>
                      <li>Create multiple accounts to evade restrictions</li>
                      <li>Fail to resolve payment disputes or outstanding debts</li>
                    </ul>
                  </div>
                </section>

                <section id="marketplace">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Store className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Marketplace Rules
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <h3 className="font-semibold text-gray-900">TrustPoint is a Platform</h3>
                    <p>
                      TrustPoint provides a marketplace platform that connects buyers and sellers. We are NOT
                      the seller of items listed on our platform. Transactions are between buyers and sellers
                      directly.
                    </p>

                    <h3 className="font-semibold text-gray-900">User Responsibility</h3>
                    <p className="text-sm">
                      Users are solely responsible for:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>The accuracy of their listings</li>
                      <li>The quality and condition of items sold</li>
                      <li>Honoring commitments made in transactions</li>
                      <li>Complying with all applicable laws and regulations</li>
                      <li>Delivery, shipping, and customer service</li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">Prohibited Items</h3>
                    <p className="text-sm mb-2">
                      The following items are strictly prohibited on TrustPoint:
                    </p>
                    <div className="bg-red-50 rounded-lg p-4">
                      <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-red-900">
                        <li className="flex items-center">
                          <Ban className="h-4 w-4 mr-2 flex-shrink-0" />
                          Weapons and ammunition
                        </li>
                        <li className="flex items-center">
                          <Ban className="h-4 w-4 mr-2 flex-shrink-0" />
                          Drugs and controlled substances
                        </li>
                        <li className="flex items-center">
                          <Ban className="h-4 w-4 mr-2 flex-shrink-0" />
                          Counterfeit or pirated goods
                        </li>
                        <li className="flex items-center">
                          <Ban className="h-4 w-4 mr-2 flex-shrink-0" />
                          Stolen items
                        </li>
                        <li className="flex items-center">
                          <Ban className="h-4 w-4 mr-2 flex-shrink-0" />
                          Adult content or services
                        </li>
                        <li className="flex items-center">
                          <Ban className="h-4 w-4 mr-2 flex-shrink-0" />
                          Live animals
                        </li>
                        <li className="flex items-center">
                          <Ban className="h-4 w-4 mr-2 flex-shrink-0" />
                          Hazardous materials
                        </li>
                        <li className="flex items-center">
                          <Ban className="h-4 w-4 mr-2 flex-shrink-0" />
                          Illegal goods or services
                        </li>
                      </ul>
                    </div>

                    <h3 className="font-semibold text-gray-900">TrustPoint's Right to Remove Listings</h3>
                    <p className="text-sm">
                      TrustPoint reserves the right to remove any listing that:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Violates these Terms</li>
                      <li>Contains prohibited items</li>
                      <li>Is fraudulent, misleading, or inaccurate</li>
                      <li>Infringes on intellectual property rights</li>
                      <li>Receives multiple user reports</li>
                      <li>Poses a safety risk to users</li>
                    </ul>
                  </div>
                </section>

                <section id="buying">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <ShoppingBag className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Buying on TrustPoint
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <h3 className="font-semibold text-gray-900">Buyer Responsibilities</h3>
                    <p>As a buyer, you agree to:</p>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Review listings carefully before making a purchase</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Communicate respectfully with sellers</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Pay for items promptly as agreed</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Inspect items upon delivery and report issues immediately</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Confirm receipt through TrustPoint Pay when satisfied</span>
                      </li>
                    </ul>

                    <div className="bg-brand-teal-50 border-l-4 border-brand-teal-500 p-4 rounded">
                      <h3 className="font-semibold text-brand-teal-900 mb-2">Review Before You Buy</h3>
                      <p className="text-sm text-brand-teal-800 mb-2">
                        Always check:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-sm text-brand-teal-800">
                        <li>Seller verification badge</li>
                        <li>Item photos and description</li>
                        <li>Price reasonableness</li>
                        <li>Seller ratings and reviews</li>
                        <li>Delivery or meetup details</li>
                      </ul>
                    </div>

                    <h3 className="font-semibold text-gray-900">Communication Through TrustPoint</h3>
                    <p className="text-sm">
                      We encourage you to communicate with sellers through TrustPoint's messaging system
                      or the provided WhatsApp contact. This creates a record that can help resolve
                      disputes if needed.
                    </p>

                    <h3 className="font-semibold text-gray-900">Reporting Suspicious Listings</h3>
                    <p className="text-sm">
                      If you encounter suspicious listings, scams, or fraudulent behavior, report them
                      immediately using the "Report Listing" button. Help keep TrustPoint safe for everyone.
                    </p>
                  </div>
                </section>

                <section id="selling">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Store className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Selling on TrustPoint
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <h3 className="font-semibold text-gray-900">Seller Responsibilities</h3>
                    <p>As a seller, you agree to:</p>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Post accurate and honest descriptions of your items</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Use clear, real photos of the actual item (not stock images)</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Set fair and reasonable prices</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Respond to buyer inquiries promptly and professionally</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Honor all commitments made to buyers</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Deliver items as described and within agreed timeframes</span>
                      </li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">Accuracy of Listings</h3>
                    <p className="text-sm">
                      You must ensure that all information in your listings is accurate, including:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Item condition (new, used, refurbished)</li>
                      <li>Brand, model, and specifications</li>
                      <li>Defects, damage, or missing parts</li>
                      <li>Availability and location</li>
                      <li>Delivery or meetup options</li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">Delivery Obligations</h3>
                    <p className="text-sm">
                      If you agree to deliver or ship an item, you must:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Package items securely to prevent damage</li>
                      <li>Ship within the agreed timeframe</li>
                      <li>Provide tracking information when available</li>
                      <li>Communicate any delays immediately</li>
                    </ul>

                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                      <h3 className="font-semibold text-red-900 mb-2">Consequences of Fraud</h3>
                      <p className="text-sm text-red-800">
                        Misleading listings, counterfeit goods, or fraudulent behavior will result in:
                      </p>
                      <ul className="list-disc list-inside space-y-1 text-sm text-red-800 mt-2">
                        <li>Immediate removal of all listings</li>
                        <li>Account suspension or permanent ban</li>
                        <li>Withholding of pending payments</li>
                        <li>Reporting to law enforcement if applicable</li>
                      </ul>
                    </div>
                  </div>
                </section>

                <section id="trustpoint-pay">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <CreditCard className="h-6 w-6 text-brand-gold-500 mr-3" />
                    TrustPoint Pay (Secure Payments / Escrow)
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <h3 className="font-semibold text-gray-900">What is TrustPoint Pay?</h3>
                    <p>
                      TrustPoint Pay is our secure payment escrow service that protects both buyers and sellers
                      during transactions. We hold the buyer's payment securely until the transaction is completed
                      successfully.
                    </p>

                    <div className="bg-brand-teal-50 border-l-4 border-brand-teal-500 p-4 rounded">
                      <h3 className="font-semibold text-brand-teal-900 mb-2">How TrustPoint Pay Works</h3>
                      <ol className="list-decimal list-inside space-y-1 text-sm text-brand-teal-800">
                        <li>Buyer pays through TrustPoint (Mobile Money or card)</li>
                        <li>TrustPoint holds the payment securely (escrow)</li>
                        <li>Seller ships or delivers the item</li>
                        <li>Buyer receives and inspects the item</li>
                        <li>Buyer confirms satisfaction or reports an issue</li>
                        <li>TrustPoint releases payment to seller (or handles dispute)</li>
                      </ol>
                    </div>

                    <h3 className="font-semibold text-gray-900">Payment Hold & Auto-Release</h3>
                    <p className="text-sm">
                      When you pay through TrustPoint Pay, your payment is held securely until:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>You confirm receipt and satisfaction with the item, OR</li>
                      <li>The auto-release period expires (typically 7 days after delivery confirmation)</li>
                    </ul>
                    <p className="text-sm mt-2">
                      Auto-release ensures that sellers receive payment even if buyers forget to confirm receipt.
                      If you have an issue with your order, you must report it before the auto-release period ends.
                    </p>

                    <h3 className="font-semibold text-gray-900">Service Fees</h3>
                    <p className="text-sm">
                      TrustPoint charges a small service fee for using TrustPoint Pay. Fees are:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Clearly displayed before you complete a transaction</li>
                      <li>Deducted from the transaction amount</li>
                      <li>Used to maintain and improve our secure payment system</li>
                      <li>Subject to change with notice</li>
                    </ul>

                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                      <h3 className="font-semibold text-red-900 mb-2">Critical Security Notice</h3>
                      <ul className="space-y-1 text-sm text-red-800">
                        <li className="flex items-start">
                          <Shield className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
                          <span>
                            <strong>TrustPoint will NEVER ask for your Mobile Money PIN or OTP.</strong>
                          </span>
                        </li>
                        <li className="flex items-start">
                          <Shield className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
                          <span>Anyone claiming to be TrustPoint staff and requesting these is a scammer.</span>
                        </li>
                        <li className="flex items-start">
                          <Shield className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
                          <span>Never share these codes with sellers, buyers, or anyone else.</span>
                        </li>
                      </ul>
                    </div>

                    <h3 className="font-semibold text-gray-900">TrustPoint is Not a Bank</h3>
                    <p className="text-sm">
                      TrustPoint Pay is a payment facilitation service, not a banking service. We partner with
                      licensed payment processors to handle transactions. We do not provide banking, lending,
                      or credit services.
                    </p>
                  </div>
                </section>

                <section id="disputes">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <AlertTriangle className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Disputes & Reporting
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <h3 className="font-semibold text-gray-900">Reporting Issues</h3>
                    <p className="text-sm">
                      If you experience a problem with a transaction, you can report it through:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>The "Report an Issue" button in your TrustPoint Pay transaction</li>
                      <li>The "Report Listing" feature on any listing page</li>
                      <li>Contacting our support team directly</li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">TrustPoint's Role in Disputes</h3>
                    <p className="text-sm">
                      When you report a dispute, TrustPoint will:
                    </p>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Review the evidence provided by both parties</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Examine communication records, photos, and transaction details</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Make a fair decision based on available evidence</span>
                      </li>
                      <li className="flex items-start">
                        <ChevronRight className="h-5 w-5 text-brand-teal-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Take appropriate action (refund, partial refund, release to seller, etc.)</span>
                      </li>
                    </ul>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold text-gray-900 mb-2">Important Limitations</h3>
                      <ul className="space-y-1 text-sm">
                        <li className="flex items-start">
                          <AlertCircle className="h-4 w-4 text-gray-600 mr-2 flex-shrink-0 mt-0.5" />
                          <span>TrustPoint's decision on disputes is final for platform actions</span>
                        </li>
                        <li className="flex items-start">
                          <AlertCircle className="h-4 w-4 text-gray-600 mr-2 flex-shrink-0 mt-0.5" />
                          <span>We review disputes fairly but cannot guarantee a specific outcome</span>
                        </li>
                        <li className="flex items-start">
                          <AlertCircle className="h-4 w-4 text-gray-600 mr-2 flex-shrink-0 mt-0.5" />
                          <span>Refunds are not guaranteed in all cases</span>
                        </li>
                        <li className="flex items-start">
                          <AlertCircle className="h-4 w-4 text-gray-600 mr-2 flex-shrink-0 mt-0.5" />
                          <span>You may seek legal remedies through Ghana's courts if needed</span>
                        </li>
                      </ul>
                    </div>

                    <h3 className="font-semibold text-gray-900">Response Time</h3>
                    <p className="text-sm">
                      We aim to review and respond to disputes within 5-7 business days. Complex cases
                      may take longer. We appreciate your patience.
                    </p>
                  </div>
                </section>

                <section id="fees">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <CreditCard className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Fees & Charges
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>
                      TrustPoint may charge fees for certain services to maintain and improve our platform.
                    </p>

                    <h3 className="font-semibold text-gray-900">Service Fees</h3>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Transaction fees for using TrustPoint Pay</li>
                      <li>Listing fees for featured or promoted listings (if applicable)</li>
                      <li>Seller commissions on successful sales</li>
                      <li>Payment processing fees</li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">Fee Transparency</h3>
                    <p className="text-sm">
                      All fees are:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Clearly displayed before you complete a transaction or action</li>
                      <li>Automatically deducted from transaction amounts</li>
                      <li>Non-refundable unless otherwise stated</li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">Changes to Fees</h3>
                    <p className="text-sm">
                      TrustPoint may change fees at any time. We will provide reasonable notice of fee
                      changes through email or platform notifications. Continued use of TrustPoint after
                      fee changes constitutes acceptance.
                    </p>

                    <h3 className="font-semibold text-gray-900">Seller Payouts</h3>
                    <p className="text-sm">
                      For sellers using TrustPoint Pay, fees are deducted before payment is released to you.
                      The amount you receive is the transaction amount minus applicable fees.
                    </p>
                  </div>
                </section>

                <section id="conduct">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Ban className="h-6 w-6 text-brand-gold-500 mr-3" />
                    User Conduct
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>
                      To maintain a safe and trustworthy marketplace, all users must follow these conduct rules.
                    </p>

                    <h3 className="font-semibold text-gray-900">Prohibited Behavior</h3>
                    <p className="text-sm mb-2">You may NOT:</p>
                    <ul className="space-y-2">
                      <li className="flex items-start">
                        <Ban className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Engage in fraud, scams, or deceptive practices</span>
                      </li>
                      <li className="flex items-start">
                        <Ban className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Harass, threaten, or abuse other users or TrustPoint staff</span>
                      </li>
                      <li className="flex items-start">
                        <Ban className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Post spam, duplicate listings, or irrelevant content</span>
                      </li>
                      <li className="flex items-start">
                        <Ban className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>List prohibited or illegal items</span>
                      </li>
                      <li className="flex items-start">
                        <Ban className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Manipulate reviews, ratings, or search rankings</span>
                      </li>
                      <li className="flex items-start">
                        <Ban className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Attempt to bypass TrustPoint's payment system to avoid fees</span>
                      </li>
                      <li className="flex items-start">
                        <Ban className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Use automated tools, bots, or scripts to access TrustPoint</span>
                      </li>
                      <li className="flex items-start">
                        <Ban className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Violate any local, national, or international laws</span>
                      </li>
                      <li className="flex items-start">
                        <Ban className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                        <span>Infringe on intellectual property rights</span>
                      </li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">Consequences of Violations</h3>
                    <p className="text-sm">
                      Violating these conduct rules may result in:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Warning notifications</li>
                      <li>Temporary account suspension</li>
                      <li>Permanent account ban</li>
                      <li>Removal of listings</li>
                      <li>Withholding of payments</li>
                      <li>Legal action or reporting to authorities</li>
                    </ul>
                  </div>
                </section>

                <section id="intellectual-property">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <FileText className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Intellectual Property
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <h3 className="font-semibold text-gray-900">TrustPoint's Intellectual Property</h3>
                    <p className="text-sm">
                      TrustPoint owns all rights to:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>The TrustPoint name, logo, and branding</li>
                      <li>Website design, layout, and graphics</li>
                      <li>Software, code, and algorithms</li>
                      <li>Content created by TrustPoint (help articles, policies, etc.)</li>
                    </ul>
                    <p className="text-sm mt-2">
                      You may not copy, reproduce, distribute, or create derivative works from TrustPoint's
                      intellectual property without written permission.
                    </p>

                    <h3 className="font-semibold text-gray-900">Your Content License to TrustPoint</h3>
                    <p className="text-sm">
                      When you post listings, photos, or other content on TrustPoint, you grant us a
                      non-exclusive, worldwide, royalty-free license to:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Display your content on TrustPoint</li>
                      <li>Store and process your content on our servers</li>
                      <li>Use your content for marketing and promotional purposes</li>
                      <li>Make your content searchable by other users</li>
                    </ul>
                    <p className="text-sm mt-2">
                      You retain ownership of your content. This license ends when you delete your content
                      or close your account (though cached copies may remain temporarily).
                    </p>

                    <h3 className="font-semibold text-gray-900">Respecting Others' Rights</h3>
                    <p className="text-sm">
                      You must not post content that infringes on others' intellectual property rights,
                      including copyrights, trademarks, or patents. Counterfeit items are strictly prohibited.
                    </p>
                  </div>
                </section>

                <section id="privacy">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Shield className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Privacy
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>
                      Your privacy is important to us. How we collect, use, and protect your personal
                      information is described in detail in our Privacy Policy.
                    </p>
                    <div className="bg-brand-teal-50 border-l-4 border-brand-teal-500 p-4 rounded">
                      <p className="text-sm text-brand-teal-900 font-medium">
                        Please read our{' '}
                        <Link to="/privacy" className="text-brand-teal-700 hover:underline font-semibold">
                          Privacy Policy
                        </Link>
                        {' '}to understand how we handle your data.
                      </p>
                    </div>
                    <p className="text-sm">
                      By using TrustPoint, you agree to the collection and use of information as described
                      in our Privacy Policy. These Terms & Conditions govern your use of the platform, while
                      the Privacy Policy governs data handling.
                    </p>
                  </div>
                </section>

                <section id="liability">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Scale className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Limitation of Liability
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <h3 className="font-semibold text-gray-900">"As Is" Service</h3>
                    <p className="text-sm">
                      TrustPoint provides the platform "as is" without warranties of any kind, express or implied.
                      We do not guarantee that:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>The platform will be uninterrupted or error-free</li>
                      <li>All listings are accurate or that items will be delivered</li>
                      <li>Users will honor their commitments</li>
                      <li>The platform is free from viruses or harmful components</li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">User Responsibility</h3>
                    <p className="text-sm">
                      TrustPoint is not responsible for:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>The actions, conduct, or content of users</li>
                      <li>The quality, safety, legality, or accuracy of listings</li>
                      <li>Failed transactions, non-delivery, or disputes between users</li>
                      <li>Financial losses from using the platform</li>
                      <li>Decisions made by buyers or sellers</li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">Limitation of Damages</h3>
                    <p className="text-sm">
                      To the maximum extent permitted by law, TrustPoint's liability for any claims arising
                      from your use of the platform is limited to the fees you paid to TrustPoint in the
                      12 months before the claim arose.
                    </p>
                    <p className="text-sm">
                      TrustPoint is not liable for indirect, incidental, special, consequential, or punitive
                      damages, including loss of profits, data, or goodwill.
                    </p>

                    <h3 className="font-semibold text-gray-900">Force Majeure</h3>
                    <p className="text-sm">
                      TrustPoint is not liable for failures or delays caused by circumstances beyond our
                      reasonable control, including natural disasters, war, strikes, internet outages, or
                      government actions.
                    </p>
                  </div>
                </section>

                <section id="termination">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <AlertCircle className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Termination
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <h3 className="font-semibold text-gray-900">Your Right to Stop Using TrustPoint</h3>
                    <p className="text-sm">
                      You may stop using TrustPoint at any time. To delete your account, go to Profile →
                      Account Settings → Delete Account. Note that:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Account deletion is permanent</li>
                      <li>Active transactions must be completed first</li>
                      <li>Some data may be retained for legal compliance</li>
                      <li>Outstanding fees must be paid before deletion</li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">TrustPoint's Right to Terminate</h3>
                    <p className="text-sm">
                      TrustPoint may suspend or terminate your account at any time, with or without notice,
                      if you:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Violate these Terms & Conditions</li>
                      <li>Engage in illegal or fraudulent activity</li>
                      <li>Pose a security risk to other users</li>
                      <li>Abuse or misuse the platform</li>
                      <li>Fail to pay fees or resolve disputes</li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">Effect of Termination</h3>
                    <p className="text-sm">
                      Upon termination:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Your access to TrustPoint is immediately revoked</li>
                      <li>All listings are removed</li>
                      <li>Pending payments may be withheld pending investigation</li>
                      <li>You remain liable for any obligations incurred before termination</li>
                    </ul>
                  </div>
                </section>

                <section id="changes">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Bell className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Changes to Terms
                  </h2>
                  <div className="space-y-3 text-gray-600">
                    <p>
                      TrustPoint may update these Terms & Conditions from time to time to reflect changes
                      in our services, business practices, or legal requirements.
                    </p>

                    <h3 className="font-semibold text-gray-900">How We Notify You</h3>
                    <p className="text-sm">
                      When we make significant changes, we will notify you by:
                    </p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      <li>Email to your registered email address</li>
                      <li>A prominent notice on the TrustPoint platform</li>
                      <li>Updating the "Last Updated" date at the top of this page</li>
                    </ul>

                    <h3 className="font-semibold text-gray-900">Your Acceptance</h3>
                    <p className="text-sm">
                      Your continued use of TrustPoint after changes are posted constitutes your acceptance
                      of the updated Terms. If you do not agree with the changes, you should stop using
                      TrustPoint and close your account.
                    </p>

                    <p className="text-sm">
                      We encourage you to review these Terms periodically to stay informed.
                    </p>
                  </div>
                </section>

                <section id="governing-law">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Scale className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Governing Law
                  </h2>
                  <div className="space-y-3 text-gray-600">
                    <p>
                      These Terms & Conditions are governed by and construed in accordance with the laws
                      of the Republic of Ghana.
                    </p>
                    <p className="text-sm">
                      Any disputes arising from these Terms or your use of TrustPoint shall be subject to
                      the exclusive jurisdiction of the courts of Ghana.
                    </p>
                    <p className="text-sm">
                      If any provision of these Terms is found to be invalid or unenforceable by a court,
                      the remaining provisions shall remain in full force and effect.
                    </p>
                  </div>
                </section>

                <section id="contact">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <Mail className="h-6 w-6 text-brand-gold-500 mr-3" />
                    Contact Information
                  </h2>
                  <div className="space-y-4 text-gray-600">
                    <p>
                      If you have questions, concerns, or need clarification about these Terms & Conditions,
                      please contact us:
                    </p>

                    <div className="bg-brand-navy-50 rounded-lg p-6 space-y-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-1">Email</h3>
                        <a href="mailto:legal@trustpoint.gh" className="text-brand-gold-600 hover:underline">
                          legal@trustpoint.gh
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
                        <strong>Need help?</strong> Visit our{' '}
                        <Link to="/help" className="text-brand-teal-700 hover:underline font-medium">
                          Help & Support Center
                        </Link>
                        {' '}for FAQs, safety tips, and to submit a support ticket.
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
                        to="/privacy"
                        className="text-sm text-brand-gold-600 hover:text-brand-gold-700 font-medium"
                      >
                        Privacy Policy
                      </Link>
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
