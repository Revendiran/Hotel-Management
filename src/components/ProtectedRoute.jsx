import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Loader2 } from 'lucide-react';

const STAFF_ROLES = ['admin', 'manager', 'staff'];

export default function ProtectedRoute({ unauthenticatedElement }) {
  const { user, profile, role, isStaff, isAuthenticated, isLoadingAuth, loading } = useAuth();
  const location = useLocation();
  const checking = isLoadingAuth ?? loading;

  // 1. Wait until authentication and role verification are completely loaded
  if (checking) {
    return (
      <div className="min-h-screen bg-sand/20 flex items-center justify-center text-navy/50 gap-2">
        <Loader2 className="animate-spin text-[#C5A059]" size={24} />
        <span className="text-sm font-semibold">Verifying guest credentials…</span>
      </div>
    );
  }

  // 2. Unauthenticated -> Redirect to Guest Login
  if (!isAuthenticated || !user) {
    return unauthenticatedElement || <Navigate to="/login" state={{ from: location }} replace />;
  }

  // 3. Multi-layer check: If user is Staff or Admin, block guest portal and redirect to Admin Dashboard
  const detectedRole = String(profile?.role || role || user?.user_metadata?.role || '').toLowerCase().trim();
  const isStaffAccount = isStaff || STAFF_ROLES.includes(detectedRole);

  if (isStaffAccount) {
    return <Navigate to="/admin-dashboard" replace />;
  }

  // 4. Authorized Guest User
  return <Outlet />;
}