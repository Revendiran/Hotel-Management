import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Loader2 } from 'lucide-react';

const STAFF_ROLES = ['admin', 'manager', 'staff'];

export default function AdminProtectedRoute() {
  const { user, role, isStaff, isLoadingAuth, loading } = useAuth();
  const location = useLocation();
  const checking = isLoadingAuth ?? loading;

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 gap-2">
        <Loader2 className="animate-spin text-[#C5A059]" size={24} />
        <span className="text-sm font-medium">Verifying staff clearance…</span>
      </div>
    );
  }

  // 1. Unauthenticated -> Redirect to Staff Login
  if (!user) {
    return <Navigate to="/admin-login" state={{ from: location }} replace />;
  }

  // 2. Guest User trying to access Admin Console -> Redirect to Guest Profile
  const hasStaffAccess = isStaff || STAFF_ROLES.includes(role);
  if (!hasStaffAccess) {
    return <Navigate to="/guest-profile" replace />;
  }

  // 3. Authorized Staff/Admin
  return <Outlet />;
}