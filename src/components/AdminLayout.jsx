import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { LayoutDashboard, CalendarCheck, BedDouble, BarChart3, Users, ArrowLeft } from 'lucide-react';

const nav = [
  { to: '/admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin-bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/admin-rooms', label: 'Room Inventory', icon: BedDouble },
  { to: '/admin-reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin-staff', label: 'Staff', icon: Users },
];

export default function AdminLayout() {
  const loc = useLocation();
  return (
    <div className="min-h-screen bg-sand/30 flex">
      <aside className="w-60 shrink-0 bg-navy text-white flex flex-col fixed inset-y-0 left-0">
        <div className="px-5 h-16 flex items-center gap-2.5 border-b border-white/10">
          <div className="w-8 h-8 rounded-lg bg-gold flex items-center justify-center font-display font-bold text-navy">S</div>
          <span className="font-display font-semibold">Staff Console</span>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map(n => {
            const Icon = n.icon;
            const active = loc.pathname === n.to;
            return (
              <Link key={n.to} to={n.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${active ? 'bg-gold text-navy font-semibold' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}>
                <Icon size={17} /> {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <Link to="/" className="flex items-center gap-2 px-3 py-2 text-sm text-white/60 hover:text-white">
            <ArrowLeft size={16} /> Back to site
          </Link>
        </div>
      </aside>
      <main className="flex-1 ml-60 p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}