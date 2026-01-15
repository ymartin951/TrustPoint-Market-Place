import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  User,
  Edit,
  Package,
  ShoppingBag,
  Bell,
  Shield,
  HelpCircle,
  FileText,
  Lock,
  LogOut,
  Trash2,
  ChevronRight,
  BadgeCheck,
  Mail,
  Phone,
} from 'lucide-react';
import { LogoutModal } from '../components/LogoutModal';
import { DeleteAccountModal } from '../components/DeleteAccountModal';
import { SEO } from '../components/SEO';

export function Profile() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  if (!isAuthenticated || !user) {
    navigate('/login');
    return null;
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SEO title="My Profile | TrustPoint" noindex={true} />
      <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
        <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-brand-navy-600 to-brand-teal-600 h-24 sm:h-32"></div>
          <div className="px-4 sm:px-6 pb-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between -mt-12 sm:-mt-16">
              <div className="flex items-end space-x-4">
                <div className="bg-brand-gold-500 rounded-full h-24 w-24 sm:h-32 sm:w-32 flex items-center justify-center text-white text-2xl sm:text-4xl font-bold border-4 border-white shadow-lg">
                  {getInitials(user.full_name)}
                </div>
                <div className="pb-2 sm:pb-4">
                  <h1 className="text-xl sm:text-2xl font-bold text-gray-900 flex items-center">
                    {user.full_name}
                    {(user.is_verified_seller || user.is_verified_importer) && (
                      <BadgeCheck className="h-5 w-5 sm:h-6 sm:w-6 text-brand-teal-500 ml-2" />
                    )}
                  </h1>
                  <div className="flex flex-col text-sm text-gray-600 mt-1">
                    {user.email && (
                      <div className="flex items-center space-x-1">
                        <Mail className="h-4 w-4" />
                        <span>{user.email}</span>
                      </div>
                    )}
                    {user.phone && (
                      <div className="flex items-center space-x-1">
                        <Phone className="h-4 w-4" />
                        <span>{user.phone}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <Link
                to="/profile/edit"
                className="mt-4 sm:mt-0 bg-brand-gold-500 text-white px-6 py-2.5 rounded-lg hover:bg-brand-gold-600 transition flex items-center justify-center space-x-2 font-medium"
              >
                <Edit className="h-4 w-4" />
                <span>Edit Profile</span>
              </Link>
            </div>

            {(user.is_verified_importer || user.is_verified_seller) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {user.is_verified_importer && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-brand-teal-100 text-brand-teal-800">
                    <BadgeCheck className="h-3 w-3 mr-1" />
                    Verified Importer
                  </span>
                )}
                {user.is_verified_seller && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-brand-navy-100 text-brand-navy-800">
                    <BadgeCheck className="h-3 w-3 mr-1" />
                    Verified Seller
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <Link
            to="/my-listings"
            className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition flex flex-col items-center justify-center text-center"
          >
            <div className="bg-brand-navy-100 rounded-full p-3 sm:p-4 mb-2 sm:mb-3">
              <Package className="h-5 w-5 sm:h-6 sm:w-6 text-brand-navy-600" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-gray-700">My Listings</span>
          </Link>

          <Link
            to="/messages"
            className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition flex flex-col items-center justify-center text-center"
          >
            <div className="bg-brand-teal-100 rounded-full p-3 sm:p-4 mb-2 sm:mb-3">
              <ShoppingBag className="h-5 w-5 sm:h-6 sm:w-6 text-brand-teal-600" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-gray-700">Messages</span>
          </Link>

          <Link
            to="/importer-verification"
            className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition flex flex-col items-center justify-center text-center"
          >
            <div className="bg-brand-gold-100 rounded-full p-3 sm:p-4 mb-2 sm:mb-3">
              <BadgeCheck className="h-5 w-5 sm:h-6 sm:w-6 text-brand-gold-600" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-gray-700">Verification</span>
          </Link>

          <Link
            to="/help"
            className="bg-white rounded-xl shadow-sm p-4 sm:p-6 hover:shadow-md transition flex flex-col items-center justify-center text-center"
          >
            <div className="bg-gray-100 rounded-full p-3 sm:p-4 mb-2 sm:mb-3">
              <HelpCircle className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-gray-700">Help</span>
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Account Settings</h2>
          </div>
          <div className="divide-y divide-gray-200">
            <Link
              to="/profile/edit"
              className="px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center space-x-3">
                <User className="h-5 w-5 text-gray-400" />
                <span className="text-sm sm:text-base text-gray-700">Edit Profile</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>

            <Link
              to="/profile/change-password"
              className="px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center space-x-3">
                <Lock className="h-5 w-5 text-gray-400" />
                <span className="text-sm sm:text-base text-gray-700">Change Password</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Marketplace</h2>
          </div>
          <div className="divide-y divide-gray-200">
            <Link
              to="/my-listings"
              className="px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center space-x-3">
                <Package className="h-5 w-5 text-gray-400" />
                <span className="text-sm sm:text-base text-gray-700">My Listings</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>

            <Link
              to="/messages"
              className="px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center space-x-3">
                <ShoppingBag className="h-5 w-5 text-gray-400" />
                <span className="text-sm sm:text-base text-gray-700">Messages</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Trust & Safety</h2>
          </div>
          <div className="divide-y divide-gray-200">
            <Link
              to="/importer-verification"
              className="px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center space-x-3">
                <BadgeCheck className="h-5 w-5 text-gray-400" />
                <span className="text-sm sm:text-base text-gray-700">Verification Status</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>

            <Link
              to="/trust"
              className="px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center space-x-3">
                <Shield className="h-5 w-5 text-gray-400" />
                <span className="text-sm sm:text-base text-gray-700">Safety Tips</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
          </div>
          <div className="divide-y divide-gray-200">
            <div className="px-4 sm:px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell className="h-5 w-5 text-gray-400" />
                <span className="text-sm sm:text-base text-gray-700">Push Notifications</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-brand-gold-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-gold-500"></div>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Support</h2>
          </div>
          <div className="divide-y divide-gray-200">
            <Link
              to="/help"
              className="px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center space-x-3">
                <HelpCircle className="h-5 w-5 text-gray-400" />
                <span className="text-sm sm:text-base text-gray-700">Help & Support</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>

            <Link
              to="/trust"
              className="px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition"
            >
              <div className="flex items-center space-x-3">
                <FileText className="h-5 w-5 text-gray-400" />
                <span className="text-sm sm:text-base text-gray-700">Terms & Privacy</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border-2 border-red-200 mb-6">
          <div className="px-4 sm:px-6 py-4 border-b border-red-200">
            <h2 className="text-lg font-semibold text-red-600">Danger Zone</h2>
          </div>
          <div className="divide-y divide-red-200">
            <button
              onClick={() => setShowLogoutModal(true)}
              className="w-full px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-red-50 transition text-left"
            >
              <div className="flex items-center space-x-3">
                <LogOut className="h-5 w-5 text-red-500" />
                <span className="text-sm sm:text-base text-red-600 font-medium">Log Out</span>
              </div>
              <ChevronRight className="h-5 w-5 text-red-400" />
            </button>

            <button
              onClick={() => setShowDeleteModal(true)}
              className="w-full px-4 sm:px-6 py-4 flex items-center justify-between hover:bg-red-50 transition text-left"
            >
              <div className="flex items-center space-x-3">
                <Trash2 className="h-5 w-5 text-red-500" />
                <span className="text-sm sm:text-base text-red-600 font-medium">Delete Account</span>
              </div>
              <ChevronRight className="h-5 w-5 text-red-400" />
            </button>
          </div>
        </div>

        <div className="text-center text-xs text-gray-500 pb-6">
          <p>Member since {new Date(user.created_at).toLocaleDateString()}</p>
        </div>
      </div>

      {showLogoutModal && <LogoutModal onClose={() => setShowLogoutModal(false)} />}
      {showDeleteModal && <DeleteAccountModal onClose={() => setShowDeleteModal(false)} />}
    </div>
  );
}
