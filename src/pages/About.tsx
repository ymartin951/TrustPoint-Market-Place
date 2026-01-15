import { Link } from 'react-router-dom';
import { Package, Users, ShoppingBag, Shield, MessageCircle, TrendingUp } from 'lucide-react';

export function About() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-brand-gold-500 to-brand-gold-600 text-white px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            About TrustPoint
          </h1>
          <p className="text-xl text-brand-gold-50">
            A Ghana-focused marketplace helping importers and local sellers connect with buyers easily.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-16">
        <section>
          <div className="flex items-center gap-3 mb-4">
            <Users className="h-8 w-8 text-brand-gold-500" />
            <h2 className="text-3xl font-bold text-gray-900">Who We Are</h2>
          </div>
          <p className="text-lg text-gray-700 leading-relaxed">
            TrustPoint is an online marketplace built to connect buyers with sellers across Ghana.
            We understand the unique needs of the Ghanaian market and provide a trusted platform where
            business happens smoothly and safely.
          </p>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4">
            <ShoppingBag className="h-8 w-8 text-brand-gold-500" />
            <h2 className="text-3xl font-bold text-gray-900">What We Do</h2>
          </div>
          <p className="text-lg text-gray-700 leading-relaxed">
            We provide a simple platform where sellers can list products with photos, prices, locations,
            and WhatsApp contact details so buyers can reach them instantly. No complicated processes,
            no hidden fees—just straightforward buying and selling.
          </p>
        </section>

        <section className="bg-brand-teal-50 rounded-xl p-8 border-2 border-brand-teal-100">
          <div className="flex items-center gap-3 mb-4">
            <Package className="h-8 w-8 text-brand-teal-700" />
            <h2 className="text-3xl font-bold text-gray-900">For Importers</h2>
          </div>
          <div className="space-y-4 text-lg text-gray-700">
            <p className="leading-relaxed">
              <strong className="text-brand-teal-700">TrustPoint is built with importers in mind.</strong> If you import
              goods from abroad and sell them locally in Ghana, this platform is for you.
            </p>
            <ul className="space-y-3 ml-6">
              <li className="flex items-start gap-3">
                <span className="text-brand-gold-500 mt-1">•</span>
                <span>List your imported goods with clear photos and prices</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-brand-gold-500 mt-1">•</span>
                <span>Showcase items already available in Ghana—no waiting for overseas shipping</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-brand-gold-500 mt-1">•</span>
                <span>Buyers can find imported products locally without ordering from foreign websites</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-brand-gold-500 mt-1">•</span>
                <span>Get direct contact with interested buyers via WhatsApp instantly</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-brand-gold-500 mt-1">•</span>
                <span>Build your customer base and grow your import business</span>
              </li>
            </ul>
            <p className="leading-relaxed pt-2">
              Whether you import electronics, fashion, cosmetics, home goods, or any other products,
              TrustPoint helps you reach Ghanaian buyers who are ready to purchase.
            </p>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4">
            <MessageCircle className="h-8 w-8 text-brand-gold-500" />
            <h2 className="text-3xl font-bold text-gray-900">For Buyers</h2>
          </div>
          <div className="space-y-4 text-lg text-gray-700">
            <p className="leading-relaxed">
              Looking for quality products available right here in Ghana? TrustPoint makes it easy:
            </p>
            <ul className="space-y-3 ml-6">
              <li className="flex items-start gap-3">
                <span className="text-brand-gold-500 mt-1">•</span>
                <span>Browse imported and local products from trusted sellers</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-brand-gold-500 mt-1">•</span>
                <span>See clear prices in Ghana Cedis and real photos</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-brand-gold-500 mt-1">•</span>
                <span>Check seller location and available items near you</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-brand-gold-500 mt-1">•</span>
                <span>Contact sellers directly on WhatsApp to negotiate and purchase</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-brand-gold-500 mt-1">•</span>
                <span>Find imported goods locally—no international shipping delays</span>
              </li>
            </ul>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-3 mb-4">
            <Shield className="h-8 w-8 text-brand-gold-500" />
            <h2 className="text-3xl font-bold text-gray-900">Trust & Safety</h2>
          </div>
          <p className="text-lg text-gray-700 leading-relaxed mb-4">
            We take trust seriously. TrustPoint encourages honest listings with real photos and accurate
            descriptions. While we don't hold payments or mediate transactions, we provide tools to help keep
            the marketplace safe:
          </p>
          <ul className="space-y-3 ml-6 text-lg text-gray-700">
            <li className="flex items-start gap-3">
              <span className="text-brand-gold-500 mt-1">•</span>
              <span>Seller profiles with location information</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-brand-gold-500 mt-1">•</span>
              <span>Report suspicious or fraudulent listings</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-brand-gold-500 mt-1">•</span>
              <span>Admin review and approval of listings</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-brand-gold-500 mt-1">•</span>
              <span>Direct communication between buyers and sellers for transparency</span>
            </li>
          </ul>
        </section>

        <section className="bg-gradient-to-r from-brand-gold-500 to-brand-gold-600 rounded-xl p-8 text-center text-white">
          <div className="flex items-center justify-center gap-3 mb-4">
            <TrendingUp className="h-8 w-8" />
            <h2 className="text-3xl font-bold">Ready to Get Started?</h2>
          </div>
          <p className="text-xl text-brand-gold-50 mb-8">
            Join TrustPoint today and start buying or selling with confidence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/create-listing"
              className="px-8 py-4 bg-white text-brand-teal-700 font-bold rounded-lg hover:bg-brand-teal-50 transition text-lg"
            >
              Post a Listing
            </Link>
            <Link
              to="/search"
              className="px-8 py-4 bg-brand-gold-700 text-white font-bold rounded-lg hover:bg-brand-gold-800 transition text-lg border-2 border-white"
            >
              Browse Listings
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
