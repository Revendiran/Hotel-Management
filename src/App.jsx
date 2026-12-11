import React from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { Toaster } from '@/components/ui/toaster';
import { AuthProvider } from '@/lib/AuthContext';
import { LanguageProvider } from '@/lib/LanguageContext';
import ScrollToTop from './components/ScrollToTop';

import ProtectedRoute from '@/components/ProtectedRoute';
import AdminProtectedRoute from '@/components/AdminProtectedRoute';
import AdminLayout from '@/components/AdminLayout';
import PageNotFound from '@/pages/PageNotFound';

// Guest & Public Pages
import Home from '@/pages/Home';
import Contact from '@/pages/Contact';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import GuestProfile from '@/pages/GuestProfile';
import BookingConfirmation from '@/pages/BookingConfirmation';
import BookingCheckout from '@/pages/BookingCheckout';
import HotelPolicies from '@/pages/HotelPolicies';
import RoomGallery from '@/pages/RoomGallery';
import DiningMenu from '@/pages/DiningMenu';
import ErodeGuide from '@/pages/ErodeGuide';
import Reviews from '@/pages/Reviews';
import AmenitiesGuide from '@/pages/AmenitiesGuide';

// Admin & Staff Dedicated Pages
import AdminLogin from '@/pages/AdminLogin';
import AdminDashboard from '@/pages/AdminDashboard';
import AdminBookings from '@/pages/AdminBookings';
import AdminBookingDetails from '@/pages/AdminBookingDetails';
import AdminRooms from '@/pages/AdminRooms';
import AdminReports from '@/pages/AdminReports';
import AdminStaff from '@/pages/AdminStaff';
import AdminInvoices from '@/pages/AdminInvoices';
import AdminAttractions from '@/pages/AdminAttractions';
import AdminSupport from '@/pages/AdminSupport';
import AdminExpenses from '@/pages/AdminExpenses';
import AdminMaintenance from '@/pages/AdminMaintenance';

export default function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <LanguageProvider>
            <Routes>
              {/* 1. Public & Guest Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/booking-confirmation" element={<BookingConfirmation />} />
              <Route path="/booking-checkout" element={<BookingCheckout />} />
              <Route path="/policies" element={<HotelPolicies />} />
              <Route path="/hotel-policies" element={<HotelPolicies />} />
              <Route path="/room-gallery" element={<RoomGallery />} />
              <Route path="/dining-menu" element={<DiningMenu />} />
              <Route path="/erode-guide" element={<ErodeGuide />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/amenities-guide" element={<AmenitiesGuide />} />

              {/* 2. Dedicated Staff & Admin Login */}
              <Route path="/admin-login" element={<AdminLogin />} />

              {/* 3. Authenticated Guest Profile (Strictly blocks staff/admins) */}
              <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
                <Route path="/guest-profile" element={<GuestProfile />} />
              </Route>

              {/* 4. Role-Gated Admin Management Routes (Strictly blocks guests) */}
              <Route element={<AdminProtectedRoute />}>
                <Route element={<AdminLayout />}>
                  <Route path="/admin-dashboard" element={<AdminDashboard />} />
                  <Route path="/admin-bookings" element={<AdminBookings />} />
                  <Route path="/admin-booking-details" element={<AdminBookingDetails />} />
                  <Route path="/admin-rooms" element={<AdminRooms />} />
                  <Route path="/admin-reports" element={<AdminReports />} />
                  <Route path="/admin-staff" element={<AdminStaff />} />
                  <Route path="/admin-invoices" element={<AdminInvoices />} />
                  <Route path="/admin-attractions" element={<AdminAttractions />} />
                  <Route path="/admin-support" element={<AdminSupport />} />
                  <Route path="/admin-expenses" element={<AdminExpenses />} />
                  <Route path="/admin-maintenance" element={<AdminMaintenance />} />
                </Route>
              </Route>

              {/* 5. Fallback 404 Route */}
              <Route path="*" element={<PageNotFound />} />
            </Routes>
          </LanguageProvider>
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  );
}