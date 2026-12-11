import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { 
  LayoutDashboard, 
  CalendarCheck, 
  BedDouble, 
  FileSpreadsheet, 
  Users, 
  Receipt, 
  MapPin, 
  HelpCircle, 
  TrendingDown, 
  Wrench, 
  LogOut, 
  ArrowLeft,
  Shield
} from 'lucide-react';

const ADMIN_NAV_ITEMS = [
  { label: 'Live Dashboard', path: '/admin-dashboard', icon: LayoutDashboard },
  { label: 'Reservations', path: '/admin-bookings', icon: CalendarCheck },
  { label: 'Tax Invoices', path: '/admin-invoices', icon: Receipt },
  { label: 'Room Inventory', path: '/admin-rooms', icon: BedDouble },
  { label: 'Maintenance Logs', path: '/admin-maintenance', icon: Wrench },
  { label: 'Expense Tracker', path: '/admin-expenses', icon: TrendingDown },
  { label: 'Guest Inquiries', path: '/admin-support', icon: HelpCircle },
  { label: 'Reports & Analytics', path: '/admin-reports', icon: FileSpreadsheet },
  { label: 'Staff & Roles', path: '/admin-staff', icon: Users },
  { label: 'Attractions Hub', path: '/admin-attractions', icon: MapPin },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, role, logout } = useAuth();

  const handleAdminLogout = async () => {
    await logout();
    navigate('/admin-login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] flex flex-col lg:flex-row font-sans antialiased">
      {/* Sidebar Navigation */}
      <aside className="w-full lg:w-64 bg-[#0F172A] border-r border-slate-800 p-5 flex flex-col justify-between shrink-0 shadow-xl z-20">
        <div>
          {/* Brand Header */}
          <div className="flex items-center gap-3 pb-6 border-b border-slate-800/80 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#1A2238] to-slate-800 border border-slate-700 flex items-center justify-center font-display font-bold text-[#C5A059] text-xl shadow-md">
              S
            </div>
            <div>
              <h2 className="font-display font-bold text-white text-base leading-tight">Sangamam</h2>
              <span className="text-[10px] text-[#C5A059] font-mono font-bold uppercase tracking-widest block">
                Staff Console
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-[#C5A059] text-slate-950 font-bold shadow-sm'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Identity & Logout */}
        <div className="pt-6 border-t border-slate-800/80 mt-6 space-y-3">
          <div className="flex items-center justify-between px-1 text-xs">
            <div className="truncate">
              <div className="font-bold text-white truncate">{profile?.full_name || 'Staff User'}</div>
              <div className="text-[11px] text-slate-400 capitalize">{role} Account</div>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" title="Online" />
          </div>

          <div className="grid grid-cols-2 gap-2">
           
            <button
              type="button"
              onClick={handleAdminLogout}
              className="py-2 px-2.5 rounded-xl bg-red-950/40 border border-red-800/60 text-red-300 hover:bg-red-900/60 text-[11px] font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogOut size={12} /> Log Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F4F6F9] min-h-screen">
        {/* Top Header Bar */}
        <header className="bg-white border-b border-slate-200/80 px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-2xs">
          <div className="flex items-center gap-2">
            <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 border border-slate-200 font-mono font-bold uppercase tracking-wider">
              {location.pathname.replace('/admin-', '').replace('-', ' ') || 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="text-slate-500 hidden sm:inline">
              Clearance: <strong className="text-slate-900 capitalize font-bold">{role}</strong>
            </span>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:text-red-700 hover:bg-red-50 hover:border-red-200 transition-colors font-semibold flex items-center gap-1.5"
            >
              <LogOut size={13} /> Exit
            </button>
          </div>
        </header>

        {/* Page Canvas */}
        <main className="p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}