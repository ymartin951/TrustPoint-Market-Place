import { Link, useNavigate } from 'react-router-dom';
import { Plus, User, LogOut, Menu, Search, MessageCircle, Shield, CreditCard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { NotificationBell } from './NotificationBell';
import TrustPointPayStatusNotice from './TrustPointPayStatusNotice';

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
      setMobileMenuOpen(false);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center">
            <img
              src="/trustpoint-logo.png"
              alt="TrustPoint"
              className="h-12 w-auto object-contain"
            />
          </Link>

          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/search" className="text-gray-700 hover:text-brand-gold-600 flex items-center space-x-1">
              <Search className="h-4 w-4" />
              <span>Search</span>
            </Link>
            <button
              onClick={() => setShowPayModal(true)}
              className="text-gray-700 hover:text-brand-gold-600 flex items-center space-x-1 relative"
            >
              <CreditCard className="h-4 w-4" />
              <span>TrustPoint Pay</span>
              <span className="ml-1 px-2 py-0.5 text-xs font-medium bg-teal-100 text-teal-700 border border-teal-300 rounded-full">
                Coming Soon
              </span>
            </button>
            {isAuthenticated ? (
              <>
                <Link to="/create-listing" className="flex items-center space-x-1 bg-brand-gold-500 text-white px-4 py-2 rounded-lg hover:bg-brand-gold-600 transition">
                  <Plus className="h-4 w-4" />
                  <span>Sell Item</span>
                </Link>
                <Link to="/messages" className="text-gray-700 hover:text-brand-gold-600 flex items-center space-x-1">
                  <MessageCircle className="h-4 w-4" />
                  <span>Messages</span>
                </Link>
                <NotificationBell />
                <Link to="/profile" className="text-gray-700 hover:text-brand-gold-600 flex items-center space-x-1">
                  <User className="h-4 w-4" />
                  <span>Profile</span>
                </Link>
                {user?.role === 'admin' && (
                  <Link to="/admin/dashboard" className="text-brand-navy-700 hover:text-brand-navy-600 flex items-center space-x-1 font-medium">
                    <Shield className="h-4 w-4" />
                    <span>Admin</span>
                  </Link>
                )}
                <button onClick={handleLogout} className="text-gray-700 hover:text-red-600 flex items-center space-x-1">
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-brand-gold-600">Login</Link>
                <Link to="/register" className="bg-brand-gold-500 text-white px-4 py-2 rounded-lg hover:bg-brand-gold-600 transition">Sign Up</Link>
              </>
            )}
          </nav>

          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden">
            <Menu className="h-6 w-6 text-gray-700" />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <nav className="flex flex-col space-y-3">
              <Link to="/search" className="text-gray-700 hover:text-brand-gold-600 flex items-center space-x-2 py-2" onClick={() => setMobileMenuOpen(false)}>
                <Search className="h-4 w-4" />
                <span>Search</span>
              </Link>
              <button
                onClick={() => {
                  setShowPayModal(true);
                  setMobileMenuOpen(false);
                }}
                className="text-gray-700 hover:text-brand-gold-600 flex items-center space-x-2 py-2 text-left"
              >
                <CreditCard className="h-4 w-4" />
                <span>TrustPoint Pay</span>
                <span className="ml-1 px-2 py-0.5 text-xs font-medium bg-teal-100 text-teal-700 border border-teal-300 rounded-full">
                  Coming Soon
                </span>
              </button>
              {isAuthenticated ? (
                <>
                  <Link to="/create-listing" className="flex items-center space-x-2 bg-brand-gold-500 text-white px-4 py-2 rounded-lg hover:bg-brand-gold-600 transition" onClick={() => setMobileMenuOpen(false)}>
                    <Plus className="h-4 w-4" />
                    <span>Sell Item</span>
                  </Link>
                  <Link to="/messages" className="text-gray-700 hover:text-brand-gold-600 flex items-center space-x-2 py-2" onClick={() => setMobileMenuOpen(false)}>
                    <MessageCircle className="h-4 w-4" />
                    <span>Messages</span>
                  </Link>
                  <Link to="/profile" className="text-gray-700 hover:text-brand-gold-600 flex items-center space-x-2 py-2" onClick={() => setMobileMenuOpen(false)}>
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                  {user?.role === 'admin' && (
                    <Link to="/admin/dashboard" className="text-brand-navy-700 hover:text-brand-navy-600 flex items-center space-x-2 py-2 font-medium" onClick={() => setMobileMenuOpen(false)}>
                      <Shield className="h-4 w-4" />
                      <span>Admin Panel</span>
                    </Link>
                  )}
                  <button onClick={handleLogout} className="text-gray-700 hover:text-red-600 flex items-center space-x-2 py-2 text-left">
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" className="text-gray-700 hover:text-brand-gold-600 py-2" onClick={() => setMobileMenuOpen(false)}>Login</Link>
                  <Link to="/register" className="bg-brand-gold-500 text-white px-4 py-2 rounded-lg hover:bg-brand-gold-600 transition inline-block text-center" onClick={() => setMobileMenuOpen(false)}>Sign Up</Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>

      {showPayModal && (
        <TrustPointPayStatusNotice
          variant="modal"
          context="general"
          onClose={() => setShowPayModal(false)}
        />
      )}
    </header>
  );
}
