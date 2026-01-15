import { Shield, CheckCircle, Star, MessageCircle, AlertCircle, Eye, Verified } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Trust() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <Shield className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            How Trust Works on TrustPoint
          </h1>
          <p className="text-lg text-gray-600">
            Making car parts trading safer and more transparent in Ghana
          </p>
        </div>

        {/* What is TrustPoint */}
        <section className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <Eye className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                What is TrustPoint?
              </h2>
              <p className="text-gray-700 mb-4">
                TrustPoint is Ghana's trusted marketplace for car parts and accessories.
                We connect buyers with sellers across all 16 regions of Ghana, making it easy
                to find genuine parts at fair prices.
              </p>
              <p className="text-gray-700">
                Our verification system helps you make informed decisions by showing you which
                sellers have been verified and what level of trust they've earned.
              </p>
            </div>
          </div>
        </section>

        {/* Verification Levels */}
        <section className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Seller Verification Levels
          </h2>

          {/* Unverified Seller */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <AlertCircle className="w-8 h-8 text-gray-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Unverified Seller
                </h3>
                <p className="text-gray-700 mb-3">
                  New sellers who have just joined TrustPoint. They haven't completed
                  our verification process yet.
                </p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-900 mb-2">What this means:</p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• No identity verification completed</li>
                    <li>• Listings await admin approval</li>
                    <li>• Still can be genuine sellers</li>
                  </ul>
                </div>
                <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-yellow-900 mb-1">Buyer Tip:</p>
                  <p className="text-sm text-yellow-800">
                    Take extra care. Ask for more photos, verify location, and consider
                    meeting in a public place before payment.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Verified Seller */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  <span className="inline-flex items-center gap-2">
                    Verified Seller
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </span>
                </h3>
                <p className="text-gray-700 mb-3">
                  Sellers who have submitted and verified their identity documents with our team.
                </p>
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-900 mb-2">What we verified:</p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Government-issued ID (Ghana Card or Passport)</li>
                    <li>• Real name and contact information</li>
                    <li>• Business location (if applicable)</li>
                  </ul>
                </div>
                <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-blue-900 mb-1">Buyer Tip:</p>
                  <p className="text-sm text-blue-800">
                    Verified sellers have proven their identity. Still verify product
                    condition and ask questions before purchasing.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Verified Importer */}
          <div>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <Star className="w-8 h-8 text-yellow-500" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  <span className="inline-flex items-center gap-2">
                    Verified Importer
                    <Verified className="w-5 h-5 text-yellow-500" />
                  </span>
                </h3>
                <p className="text-gray-700 mb-3">
                  Professional importers who have provided extensive verification including
                  business documentation and import credentials.
                </p>
                <div className="bg-yellow-50 rounded-lg p-4">
                  <p className="text-sm font-medium text-gray-900 mb-2">What we verified:</p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Government-issued ID</li>
                    <li>• Business registration documents</li>
                    <li>• Import/export licenses or proof of importing activity</li>
                    <li>• Physical business address</li>
                  </ul>
                </div>
                <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-green-900 mb-1">Buyer Tip:</p>
                  <p className="text-sm text-green-800">
                    These are established businesses with verified import operations.
                    They typically have larger inventories and professional operations.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Why WhatsApp Communication */}
        <section className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <MessageCircle className="w-8 h-8 text-green-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Why We Use WhatsApp
              </h2>
              <p className="text-gray-700 mb-4">
                In Ghana, WhatsApp is the most trusted and widely used communication platform.
                Here's why we connect you directly via WhatsApp:
              </p>
              <ul className="space-y-3 text-gray-700">
                <li className="flex gap-3">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>Instant Communication:</strong> Talk directly with sellers in real-time</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>Share Photos & Videos:</strong> Get detailed views of parts before buying</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>Voice & Video Calls:</strong> Discuss details and build trust</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>No Hidden Fees:</strong> Direct contact means no platform commission</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-green-600 font-bold">✓</span>
                  <span><strong>Keep Records:</strong> All conversations saved in your WhatsApp history</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Smart Buyer Tips */}
        <section className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <Shield className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Smart Buyer Tips
              </h2>
              <p className="text-gray-700 mb-4">
                Follow these tips to have a safe and successful buying experience:
              </p>

              <div className="space-y-4">
                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Before Contacting:</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Check seller verification status</li>
                    <li>• Read the full listing description carefully</li>
                    <li>• Note the location and delivery options</li>
                  </ul>
                </div>

                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">When Chatting on WhatsApp:</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Ask for additional photos from different angles</li>
                    <li>• Request videos of the part if possible</li>
                    <li>• Confirm compatibility with your vehicle</li>
                    <li>• Ask about warranty or return policy</li>
                    <li>• Clarify delivery terms and costs</li>
                  </ul>
                </div>

                <div className="bg-blue-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Before Payment:</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Inspect the part in person when possible</li>
                    <li>• For deliveries, use trusted courier services</li>
                    <li>• Consider payment on delivery options</li>
                    <li>• Never send full payment before seeing the item</li>
                    <li>• Keep all WhatsApp messages as proof</li>
                  </ul>
                </div>

                <div className="bg-green-50 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Meeting in Person:</h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>• Meet in public, well-lit locations</li>
                    <li>• Bring a friend or mechanic if possible</li>
                    <li>• Test the part before completing purchase</li>
                    <li>• Trust your instincts</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trust Disclaimer */}
        <section className="bg-gray-100 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-3">
            Important Disclaimer
          </h2>
          <p className="text-gray-700 mb-3">
            TrustPoint is a listing platform that connects buyers and sellers. While we
            verify seller identities, we do not:
          </p>
          <ul className="text-gray-700 space-y-2 mb-4">
            <li>• Guarantee product quality or authenticity</li>
            <li>• Handle payments or transactions</li>
            <li>• Provide warranties or refunds</li>
            <li>• Mediate disputes between buyers and sellers</li>
          </ul>
          <p className="text-gray-700 font-medium">
            All transactions are between you and the seller directly. Please exercise caution
            and follow our smart buyer tips for the safest experience.
          </p>
        </section>

        {/* Report Issues */}
        <section className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-red-900 mb-3">
            Report Suspicious Activity
          </h2>
          <p className="text-red-800 mb-3">
            If you encounter fraudulent listings, fake verification claims, or suspicious
            behavior, please report it immediately using the "Report" button on any listing.
          </p>
          <p className="text-red-800">
            Your reports help us keep TrustPoint safe for everyone.
          </p>
        </section>

        {/* Back to Home */}
        <div className="text-center">
          <Link
            to="/"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Start Shopping Safely
          </Link>
        </div>
      </div>
    </div>
  );
}
