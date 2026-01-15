import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { Analytics } from './components/Analytics';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';
import GlobalPaymentNotice from './components/GlobalPaymentNotice';
import FloatingWhatsAppButton from './components/FloatingWhatsAppButton';
import { Home } from './pages/Home';
import { About } from './pages/About';
import Trust from './pages/Trust';
import { Search } from './pages/Search';
import { ListingDetail } from './pages/ListingDetail';
import { SellerProfile } from './pages/SellerProfile';
import { CreateListing } from './pages/CreateListing';
import { EditListing } from './pages/EditListing';
import { MyListings } from './pages/MyListings';
import { Messages } from './pages/Messages';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Profile } from './pages/Profile';
import { EditProfile } from './pages/EditProfile';
import { ChangePassword } from './pages/ChangePassword';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { ImporterVerification } from './pages/ImporterVerification';
import { ApplyImporter } from './pages/ApplyImporter';
import { ApplySellerVerification } from './pages/ApplySellerVerification';
import { Help } from './pages/Help';
import AdminDashboard from './pages/admin/Dashboard';
import AdminSafety from './pages/admin/Safety';
import AdminListings from './pages/admin/Listings';
import AdminEditListing from './pages/admin/EditListing';
import AdminUsers from './pages/admin/Users';
import AdminReports from './pages/admin/Reports';
import AdminListingReports from './pages/admin/ListingReports';
import { Importers } from './pages/admin/Importers';
import { SellerVerifications } from './pages/admin/SellerVerifications';
import AdminSupportTickets from './pages/admin/SupportTickets';
import AdminAnalytics from './pages/admin/Analytics';

function App() {
  return (
    <Router>
      <ScrollToTop />
      <Analytics />
      <AuthProvider>
        <div className="min-h-screen bg-gray-50 flex flex-col">
          <Header />
          <GlobalPaymentNotice />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/trust" element={<Trust />} />
              <Route path="/help" element={<Help />} />
              <Route path="/privacy" element={<Privacy />} />
              <Route path="/privacy-policy" element={<Privacy />} />
              <Route path="/terms" element={<Terms />} />
              <Route path="/terms-and-conditions" element={<Terms />} />
              <Route path="/search" element={<Search />} />
              <Route path="/listing/:id" element={<ListingDetail />} />
              <Route path="/seller/:id" element={<SellerProfile />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile/edit"
                element={
                  <ProtectedRoute>
                    <EditProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile/change-password"
                element={
                  <ProtectedRoute>
                    <ChangePassword />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/create-listing"
                element={
                  <ProtectedRoute>
                    <CreateListing />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-listings"
                element={
                  <ProtectedRoute>
                    <MyListings />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/listings/:id/edit"
                element={
                  <ProtectedRoute>
                    <EditListing />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/messages"
                element={
                  <ProtectedRoute>
                    <Messages />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/importer-verification"
                element={
                  <ProtectedRoute>
                    <ImporterVerification />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/apply-importer"
                element={
                  <ProtectedRoute>
                    <ApplyImporter />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/apply-seller-verification"
                element={
                  <ProtectedRoute>
                    <ApplySellerVerification />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/safety"
                element={
                  <AdminRoute>
                    <AdminSafety />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/listings"
                element={
                  <AdminRoute>
                    <AdminListings />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/listings/:id/edit"
                element={
                  <AdminRoute>
                    <AdminEditListing />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <AdminRoute>
                    <AdminUsers />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/importers"
                element={
                  <AdminRoute>
                    <Importers />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/seller-verifications"
                element={
                  <AdminRoute>
                    <SellerVerifications />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <AdminRoute>
                    <AdminReports />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/listing-reports"
                element={
                  <AdminRoute>
                    <AdminListingReports />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/support"
                element={
                  <AdminRoute>
                    <AdminSupportTickets />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/analytics"
                element={
                  <AdminRoute>
                    <AdminAnalytics />
                  </AdminRoute>
                }
              />
            </Routes>
          </div>
          <Footer />
          <FloatingWhatsAppButton />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
