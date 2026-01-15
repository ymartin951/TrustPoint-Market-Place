import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  ChevronDown,
  ShoppingBag,
  Store,
  Shield,
  AlertTriangle,
  Mail,
  Phone,
  FileText
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TrustPointPayStatusNotice from '../components/TrustPointPayStatusNotice';
import { WHATSAPP_SUPPORT_NUMBER } from '../config/features';
import { trackWhatsAppSupportClick } from '../lib/analytics';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSection {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  faqs: FAQItem[];
}

export function Help() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [expandedFAQs, setExpandedFAQs] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.full_name || '',
    contact: user?.phone || user?.email || '',
    category: '',
    orderId: '',
    listingId: '',
    message: ''
  });

  const faqSections: FAQSection[] = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: ShoppingBag,
      faqs: [
        {
          question: 'What is TrustPoint?',
          answer: 'TrustPoint is Ghana\'s trusted online marketplace where verified importers and sellers connect with buyers. We provide a safe platform for buying and selling authentic products with buyer protection through secure payment options.'
        },
        {
          question: 'Do I need an account to browse?',
          answer: 'No, you can browse listings without creating an account. However, to contact sellers, post listings, or use secure payment features, you\'ll need to create a free account.'
        },
        {
          question: 'How do I create an account?',
          answer: 'Click "Sign Up" at the top of any page. Enter your full name, phone number or email, and create a password. You\'ll receive a verification code to confirm your account. It takes less than 2 minutes!'
        },
        {
          question: 'How do I reset my password?',
          answer: 'Click "Login" then "Forgot Password". Enter your email or phone number and we\'ll send you instructions to reset your password.'
        },
        {
          question: 'How do I update my profile?',
          answer: 'Log in and click on your name in the top navigation. Select "My Profile" to update your name, phone number, email, and other details.'
        }
      ]
    },
    {
      id: 'buying',
      title: 'Buying on TrustPoint',
      icon: ShoppingBag,
      faqs: [
        {
          question: 'How do I find products?',
          answer: 'Use the search bar at the top or click "Search" to browse by category, region, or price range. You can filter for verified sellers or items already in Ghana for faster delivery.'
        },
        {
          question: 'How do I contact a seller?',
          answer: 'Click on any listing to view details. You\'ll see a WhatsApp button to message the seller directly. Make sure to introduce yourself and ask about availability, condition, and delivery options.'
        },
        {
          question: 'How do I place an order?',
          answer: 'After chatting with the seller on WhatsApp and agreeing on details, you can arrange payment. For added security, look for listings that offer "Payment secured by TrustPoint" to protect your money until you receive the item.'
        },
        {
          question: 'What should I check before paying?',
          answer: 'Always verify: (1) Seller has verification badge if possible, (2) Item photos look real (not stock images), (3) Price is reasonable (too cheap = suspicious), (4) Seller responds professionally, (5) Never pay via bank transfer to unknown accounts - use secure payment when available.'
        },
        {
          question: 'What if the seller doesn\'t respond?',
          answer: 'If a seller hasn\'t replied within 24 hours, try messaging again. If still no response after 48 hours, you can report the inactive listing using the "Report" button on the listing page.'
        },
        {
          question: 'How do I report a suspicious listing?',
          answer: 'To report a listing:\n\n1. Open the listing page\n2. Look for the "Report this listing" button (flag icon at the top or text link at the bottom)\n3. Select the reason: Scam/Fraud, Prohibited item, Fake/misleading info, Harassment, Spam, Stolen item, or Other\n4. Provide detailed information about why you\'re reporting (minimum 10 characters)\n5. Confirm your report is truthful\n6. Submit\n\nOur Safety Team reviews all reports within 24 hours. You can report even if you\'re not logged in. Your report helps keep TrustPoint safe for everyone.'
        }
      ]
    },
    {
      id: 'selling',
      title: 'Selling on TrustPoint',
      icon: Store,
      faqs: [
        {
          question: 'How do I post an item?',
          answer: 'Log in and click "Sell Item". Upload clear photos of your product, write an honest description, set your price, choose your location, and submit. Your listing will be reviewed and approved within 24 hours.'
        },
        {
          question: 'What items are not allowed?',
          answer: 'We do not allow: weapons, drugs, counterfeit goods, stolen items, adult content, live animals, or anything illegal in Ghana. Check our Prohibited Items Policy for the full list.'
        },
        {
          question: 'How do I edit or delete a listing?',
          answer: 'Go to "My Listings" in your profile. Click the three dots on any listing to edit details or delete it. You can update price, photos, and description anytime.'
        },
        {
          question: 'How do I get more buyers?',
          answer: 'Tips to boost your sales: (1) Post clear, well-lit photos from multiple angles, (2) Write detailed descriptions with measurements/specs, (3) Price competitively by checking similar items, (4) Respond quickly to buyer messages, (5) Get verified as a seller to build trust.'
        },
        {
          question: 'How do I handle delivery or meetups safely?',
          answer: 'For meetups: Choose public places like malls or banks during daytime. Bring a friend. Never invite strangers to your home. For delivery: Use trusted courier services. Take photos before shipping. Request signature on delivery. Keep all receipts.'
        },
        {
          question: 'Why was my listing rejected or removed?',
          answer: 'Common reasons: poor quality photos, prohibited item, suspected counterfeit, misleading description, duplicate listing, or violation of our policies. Check your email for details and contact support if you need clarification.'
        }
      ]
    },
    {
      id: 'payments',
      title: 'TrustPoint Pay (Secure Payments)',
      icon: Shield,
      faqs: [
        {
          question: 'Is TrustPoint Pay available now?',
          answer: 'TrustPoint Pay is coming soon. Secure payments (escrow) are not available yet. For now, please pay only after you inspect the item. Meet in safe public places and never share your Mobile Money PIN or OTP with anyone.'
        },
        {
          question: 'What will TrustPoint Pay be when it launches?',
          answer: 'TrustPoint Pay will be our secure payment service that protects both buyers and sellers. When you pay through TrustPoint, your money will be held safely until you confirm you received the item in good condition. This is not available yet.'
        },
        {
          question: 'How will "payment secured by TrustPoint" work?',
          answer: 'When available: Step 1: You pay through TrustPoint (Mobile Money or card). Step 2: Seller ships the item. Step 3: You receive and inspect the item. Step 4: You confirm it\'s good or report an issue. Step 5: We release payment to the seller. Your money is protected throughout! This feature is coming soon.'
        },
        {
          question: 'What should I do until TrustPoint Pay is available?',
          answer: 'For now, only pay after you inspect the item in person. Meet in safe public places like malls or banks during daytime. Bring a friend. Never send money to strangers via Mobile Money. Never share your OTP or PIN. Check seller verification badges. If you have questions, contact us on WhatsApp at ' + WHATSAPP_SUPPORT_NUMBER + '.'
        },
        {
          question: 'When will TrustPoint Pay launch?',
          answer: 'We\'re working hard to bring TrustPoint Pay to you soon. We want to make sure it\'s completely secure and easy to use. Follow us for updates, or contact us on WhatsApp at ' + WHATSAPP_SUPPORT_NUMBER + ' for more information.'
        }
      ]
    },
    {
      id: 'safety',
      title: 'Safety & Scam Prevention',
      icon: AlertTriangle,
      faqs: [
        {
          question: 'How to avoid scams',
          answer: 'Follow these rules: (1) Never send money via Mobile Money to unknown people, (2) Don\'t share OTP codes or PIN numbers with anyone, (3) Meet in public places for handovers, (4) Check seller verification badges, (5) If a deal seems too good to be true, it probably is, (6) Use TrustPoint Pay when available for protection.'
        },
        {
          question: 'Common scam signs to watch for',
          answer: 'Red flags include: Seller asks for payment outside TrustPoint, price is extremely low for brand new items, seller pressures you to "pay now before someone else buys", uses only stock photos (not real photos), asks for your OTP or mobile money PIN, refuses to meet in person or video call for expensive items.'
        },
        {
          question: 'Safe meetup checklist',
          answer: '✓ Choose a public place (mall, bank, busy area). ✓ Meet during daytime. ✓ Bring a friend or family member. ✓ Tell someone where you\'re going. ✓ Inspect the item thoroughly before paying. ✓ Count your money or verify payment before handing over the item. ✓ Never go to someone\'s home or invite them to yours.'
        },
        {
          question: 'Never share OTP or PIN - Why?',
          answer: 'Your OTP (One-Time Password) and Mobile Money PIN are like your bank password. Scammers pretend to be "TrustPoint support" or "Mobile Money agents" and ask for these codes to steal your money. IMPORTANT: TrustPoint will NEVER ask for your OTP or PIN. Mobile Money agents will NEVER need your PIN. Keep these secret always!'
        },
        {
          question: 'How TrustPoint handles disputes',
          answer: 'If you have an issue with a transaction using TrustPoint Pay, report it immediately. Our team investigates by: reviewing messages, checking photos, contacting both parties, and examining evidence. We aim to resolve most disputes within 5-7 business days. Outcomes may include full refunds, partial refunds, or returns.'
        },
        {
          question: 'How to report abuse',
          answer: 'Report suspicious activity immediately: (1) Click "Report" on any listing, (2) Use the contact form below to report a user, (3) Email support@trustpoint.gh with details and screenshots. We take all reports seriously and investigate within 24 hours. Repeat offenders are permanently banned.'
        }
      ]
    },
    {
      id: 'account-privacy',
      title: 'Account & Privacy',
      icon: Shield,
      faqs: [
        {
          question: 'How do you protect my data?',
          answer: 'We use industry-standard encryption to protect your personal information. Your payment details are never stored on our servers. We never share your phone number or email with third parties without your permission. Read our Privacy Policy for full details.'
        },
        {
          question: 'Can I delete my account?',
          answer: 'Yes. Go to "My Profile" > "Account Settings" > "Delete Account". Please note: deleting your account is permanent and will remove all your listings, messages, and order history. Active orders must be completed first.'
        },
        {
          question: 'How do I change my phone number or email?',
          answer: 'Log in and go to "My Profile" > "Account Settings". Update your email or phone number and verify it with the code we send. This ensures your account stays secure.'
        }
      ]
    }
  ];

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const toggleFAQ = (faqId: string) => {
    setExpandedFAQs(prev =>
      prev.includes(faqId)
        ? prev.filter(id => id !== faqId)
        : [...prev, faqId]
    );
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (!expandedSections.includes(sectionId)) {
        setExpandedSections(prev => [...prev, sectionId]);
      }
    }
  };

  const filteredSections = faqSections.map(section => ({
    ...section,
    faqs: section.faqs.filter(faq =>
      searchQuery === '' ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  })).filter(section => section.faqs.length > 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.contact || !formData.category || !formData.message) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('support_tickets')
        .insert({
          user_id: user?.id || null,
          name: formData.name,
          contact: formData.contact,
          category: formData.category,
          order_id: formData.orderId || null,
          listing_id: formData.listingId || null,
          message: formData.message,
          status: 'OPEN'
        });

      if (error) throw error;

      showToast('Thanks! Support has received your message.', 'success');
      setFormData({
        name: user?.full_name || '',
        contact: user?.phone || user?.email || '',
        category: '',
        orderId: '',
        listingId: '',
        message: ''
      });
    } catch (error) {
      console.error('Error submitting support ticket:', error);
      showToast('Failed to submit. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-brand-navy-900 text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold mb-4">Help & Support</h1>
          <p className="text-xl text-gray-300">
            We're here to help you use TrustPoint safely and confidently.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search help articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          <button
            onClick={() => scrollToSection('buying')}
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition text-left border border-gray-200"
          >
            <ShoppingBag className="h-8 w-8 text-brand-gold-500 mb-3" />
            <h3 className="font-semibold text-lg mb-2">Buying on TrustPoint</h3>
            <p className="text-sm text-gray-600">
              Find products, contact sellers, and make safe purchases
            </p>
          </button>

          <button
            onClick={() => scrollToSection('selling')}
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition text-left border border-gray-200"
          >
            <Store className="h-8 w-8 text-brand-gold-500 mb-3" />
            <h3 className="font-semibold text-lg mb-2">Selling on TrustPoint</h3>
            <p className="text-sm text-gray-600">
              Post listings, manage orders, and grow your sales
            </p>
          </button>

          <button
            onClick={() => scrollToSection('payments')}
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition text-left border border-gray-200 relative"
          >
            <span className="absolute top-4 right-4 px-2 py-1 text-xs font-medium bg-teal-100 text-teal-700 border border-teal-300 rounded-full">
              Coming Soon
            </span>
            <Shield className="h-8 w-8 text-brand-teal-500 mb-3" />
            <h3 className="font-semibold text-lg mb-2">TrustPoint Pay</h3>
            <p className="text-sm text-gray-600">
              Secure payments with buyer and seller protection
            </p>
          </button>

          <button
            onClick={() => scrollToSection('safety')}
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition text-left border border-gray-200"
          >
            <AlertTriangle className="h-8 w-8 text-brand-teal-500 mb-3" />
            <h3 className="font-semibold text-lg mb-2">Safety & Scams</h3>
            <p className="text-sm text-gray-600">
              Stay safe and avoid common scams on the platform
            </p>
          </button>
        </div>

        <div className="space-y-6 mb-12">
          {filteredSections.length === 0 ? (
            <div className="bg-white rounded-lg p-8 text-center">
              <p className="text-gray-500">No results found for "{searchQuery}"</p>
            </div>
          ) : (
            filteredSections.map((section) => (
              <div key={section.id} id={section.id} className="bg-white rounded-lg shadow-sm">
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-3">
                    <section.icon className="h-6 w-6 text-brand-gold-500" />
                    <h2 className="text-xl font-semibold text-gray-900">{section.title}</h2>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 text-gray-500 transition-transform ${
                      expandedSections.includes(section.id) ? 'transform rotate-180' : ''
                    }`}
                  />
                </button>

                {expandedSections.includes(section.id) && (
                  <div className="px-6 pb-4 space-y-3">
                    {section.id === 'payments' && (
                      <div className="mb-4">
                        <TrustPointPayStatusNotice
                          variant="inline"
                          context="help"
                        />
                      </div>
                    )}
                    {section.faqs.map((faq, index) => {
                      const faqId = `${section.id}-${index}`;
                      return (
                        <div key={faqId} className="border-t pt-3">
                          <button
                            onClick={() => toggleFAQ(faqId)}
                            className="w-full text-left flex items-start justify-between gap-4 py-2 hover:text-brand-gold-600 transition"
                          >
                            <span className="font-medium">{faq.question}</span>
                            <ChevronDown
                              className={`h-5 w-5 flex-shrink-0 mt-0.5 transition-transform ${
                                expandedFAQs.includes(faqId) ? 'transform rotate-180' : ''
                              }`}
                            />
                          </button>
                          {expandedFAQs.includes(faqId) && (
                            <div className="mt-2 text-gray-600 leading-relaxed whitespace-pre-line">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6 mb-12">
          <h2 className="text-2xl font-bold mb-6">Contact Support</h2>
          <p className="text-gray-600 mb-6">
            Can't find what you're looking for? Send us a message and we'll get back to you within 24 hours.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email or Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.contact}
                  onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
              >
                <option value="">Select a category</option>
                <option value="Buying">Buying</option>
                <option value="Selling">Selling</option>
                <option value="Payments">Payments</option>
                <option value="Safety">Safety</option>
                <option value="Account">Account</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Order ID (optional)
                </label>
                <input
                  type="text"
                  value={formData.orderId}
                  onChange={(e) => setFormData({ ...formData, orderId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                  placeholder="e.g., ORD-12345"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Listing ID (optional)
                </label>
                <input
                  type="text"
                  value={formData.listingId}
                  onChange={(e) => setFormData({ ...formData, listingId: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                  placeholder="e.g., listing ID"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={5}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-gold-500"
                placeholder="Describe your issue or question..."
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-brand-gold-500 text-white py-3 rounded-lg font-medium hover:bg-brand-gold-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="font-semibold mb-3">Other ways to reach us:</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand-gold-500" />
                <a href="mailto:support@trustpoint.gh" className="hover:text-brand-gold-600">
                  support@trustpoint.gh
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand-gold-500" />
                <a
                  href={`https://wa.me/${WHATSAPP_SUPPORT_NUMBER.replace(/\s/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppSupportClick({ source: 'help_page' })}
                  className="hover:text-brand-gold-600"
                >
                  WhatsApp: {WHATSAPP_SUPPORT_NUMBER}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-100 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Policies & Legal</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Link to="/trust" className="flex items-center gap-2 text-brand-navy-700 hover:text-brand-gold-600 transition">
              <FileText className="h-4 w-4" />
              <span>Trust & Safety Tips</span>
            </Link>
            <Link to="/terms" className="flex items-center gap-2 text-brand-navy-700 hover:text-brand-gold-600 transition">
              <FileText className="h-4 w-4" />
              <span>Terms & Conditions</span>
            </Link>
            <Link to="/privacy" className="flex items-center gap-2 text-brand-navy-700 hover:text-brand-gold-600 transition">
              <FileText className="h-4 w-4" />
              <span>Privacy Policy</span>
            </Link>
            <button className="flex items-center gap-2 text-brand-navy-700 hover:text-brand-gold-600 transition text-left">
              <FileText className="h-4 w-4" />
              <span>Prohibited Items Policy</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}