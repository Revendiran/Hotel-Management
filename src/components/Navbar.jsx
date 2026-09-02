import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { useLang } from '@/lib/LanguageContext';
import { 
  Menu, 
  X, 
  User, 
  LogOut, 
  Shield, 
  BedDouble, 
  Utensils, 
  Image as ImageIcon, 
  MapPin, 
  FileText 
} from 'lucide-react';

const STAFF_ROLES = ['admin', 'manager', 'staff'];

export default function Navbar({ onOpenBookingModal }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, role, isStaff, logout } = useAuth();
  const { lang, setLang } = useLang();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const authRoutes = ['/login', '/register', '/admin-login', '/forgot-password', '/reset-password'];
  const isAuthPage = authRoutes.includes(location.pathname);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  if (isAuthPage) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const detectedRole = String(profile?.role || role || user?.user_metadata?.role || '').toLowerCase().trim();
  const isStaffUser = isStaff || STAFF_ROLES.includes(detectedRole);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#1A2238]/95 backdrop-blur-md shadow-lg border-b border-[#C5A059]/30 py-3.5 text-white'
          : 'bg-white border-b border-sand/70 shadow-xs py-5 text-navy'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center font-display text-xl font-bold transition-all shadow-sm ${
              scrolled
                ? 'bg-[#C5A059] text-[#1A2238]'
                : 'bg-[#1A2238] text-[#C5A059] group-hover:bg-[#C5A059] group-hover:text-[#1A2238]'
            }`}
          >
            S
          </div>
          <div>
            <span
              className={`font-display text-lg font-bold tracking-tight block leading-tight transition-colors ${
                scrolled ? 'text-white' : 'text-[#1A2238]'
              }`}
            >
              Sangamam
            </span>
            <span className="text-[10px] uppercase tracking-widest text-[#C5A059] font-bold block">
              Residency · Erode
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold uppercase tracking-wider">
          <Link
            to="/"
            className={`transition-colors hover:text-[#C5A059] ${
              location.pathname === '/' ? 'text-[#C5A059]' : scrolled ? 'text-white/80' : 'text-navy/70'
            }`}
          >
            Home
          </Link>
          <Link
            to="/room-gallery"
            className={`transition-colors hover:text-[#C5A059] ${
              location.pathname === '/room-gallery' ? 'text-[#C5A059]' : scrolled ? 'text-white/80' : 'text-navy/70'
            }`}
          >
            Gallery
          </Link>
          <Link
            to="/dining-menu"
            className={`transition-colors hover:text-[#C5A059] ${
              location.pathname === '/dining-menu' ? 'text-[#C5A059]' : scrolled ? 'text-white/80' : 'text-navy/70'
            }`}
          >
            Dining
          </Link>
          <Link
            to="/erode-guide"
            className={`transition-colors hover:text-[#C5A059] ${
              location.pathname === '/erode-guide' ? 'text-[#C5A059]' : scrolled ? 'text-white/80' : 'text-navy/70'
            }`}
          >
            Local Guide
          </Link>
          <Link
            to="/amenities-guide"
            className={`transition-colors hover:text-[#C5A059] ${
              location.pathname === '/amenities-guide' ? 'text-[#C5A059]' : scrolled ? 'text-white/80' : 'text-navy/70'
            }`}
          >
            Amenities
          </Link>
          <Link
            to="/policies"
            className={`transition-colors hover:text-[#C5A059] ${
              location.pathname === '/policies' ? 'text-[#C5A059]' : scrolled ? 'text-white/80' : 'text-navy/70'
            }`}
          >
            Policies
          </Link>
        </nav>

        {/* Auth & Role Controls */}
        <div className="hidden lg:flex items-center gap-3">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ta' : 'en')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
              scrolled
                ? 'border-white/20 text-white/80 hover:bg-white/10'
                : 'border-sand bg-sand/30 text-navy hover:bg-sand/60'
            }`}
          >
            {lang === 'en' ? 'தமிழ்' : 'ENG'}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              {/* STAFF/ADMIN: Exclusively show Console */}
              {isStaffUser ? (
                <Link
                  to="/admin-dashboard"
                  className="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#C5A059] text-navy hover:opacity-90 transition-all flex items-center gap-1.5 shadow-sm"
                >
                  <Shield size={14} /> Staff Console
                </Link>
              ) : (
                /* GUEST: Show Guest Profile Account */
                <Link
                  to="/guest-profile"
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all border ${
                    scrolled
                      ? 'border-white/20 text-white bg-white/10 hover:bg-white/20'
                      : 'border-sand text-navy bg-sand/20 hover:bg-sand/50'
                  }`}
                >
                  <User size={14} className="text-[#C5A059]" />
                  <span className="max-w-[110px] truncate">
                    {profile?.full_name?.split(' ')[0] || user.email?.split('@')[0] || 'My Account'}
                  </span>
                </Link>
              )}

              {/* Universal Logout */}
              <button
                type="button"
                onClick={handleLogout}
                title="Log out"
                className={`p-2 rounded-xl border transition-colors flex items-center justify-center ${
                  scrolled
                    ? 'border-white/20 text-white/70 hover:text-red-300 hover:bg-white/10'
                    : 'border-sand text-navy/60 hover:text-red-600 hover:bg-red-50'
                }`}
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  scrolled ? 'text-white hover:text-[#C5A059]' : 'text-navy hover:text-[#C5A059]'
                }`}
              >
                Log In
              </Link>

              {onOpenBookingModal ? (
                <button
                  type="button"
                  onClick={onOpenBookingModal}
                  className="px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-bold hover:bg-navy/90 transition-all shadow-sm flex items-center gap-1.5"
                >
                  <BedDouble size={14} className="text-[#C5A059]" /> Reserve Stay
                </button>
              ) : (
                <Link
                  to="/#rooms"
                  className="px-5 py-2.5 rounded-xl bg-[#C5A059] text-navy text-xs font-bold hover:opacity-95 transition-all shadow-sm"
                >
                  Book Room
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-xl border ${
              scrolled ? 'border-white/20 text-white' : 'border-sand text-navy'
            }`}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#1A2238] border-b border-[#C5A059]/30 text-white px-5 py-6 space-y-4 shadow-2xl animate-in slide-in-from-top-4 duration-200">
          <nav className="flex flex-col space-y-3 text-sm font-semibold border-b border-white/10 pb-5">
            <Link to="/" className="flex items-center gap-2.5 hover:text-[#C5A059]">
              <BedDouble size={16} className="text-[#C5A059]" /> Home & Rooms
            </Link>
            <Link to="/room-gallery" className="flex items-center gap-2.5 hover:text-[#C5A059]">
              <ImageIcon size={16} className="text-[#C5A059]" /> Gallery
            </Link>
            <Link to="/dining-menu" className="flex items-center gap-2.5 hover:text-[#C5A059]">
              <Utensils size={16} className="text-[#C5A059]" /> Dining Menu
            </Link>
            <Link to="/erode-guide" className="flex items-center gap-2.5 hover:text-[#C5A059]">
              <MapPin size={16} className="text-[#C5A059]" /> Local Erode Guide
            </Link>
            <Link to="/policies" className="flex items-center gap-2.5 hover:text-[#C5A059]">
              <FileText size={16} className="text-[#C5A059]" /> Hotel Policies
            </Link>
          </nav>

          <div className="pt-2 flex flex-col gap-3">
            {user ? (
              <>
                {isStaffUser ? (
                  <Link
                    to="/admin-dashboard"
                    className="w-full py-3 rounded-xl bg-[#C5A059] text-navy font-bold text-center text-sm flex items-center justify-center gap-2"
                  >
                    <Shield size={16} /> Staff Operations Console
                  </Link>
                ) : (
                  <Link
                    to="/guest-profile"
                    className="w-full py-3 rounded-xl bg-white/10 border border-white/20 text-white font-semibold text-center text-sm flex items-center justify-center gap-2"
                  >
                    <User size={16} className="text-[#C5A059]" /> Guest Profile ({profile?.full_name || 'My Bookings'})
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-3 rounded-xl border border-red-400/40 text-red-300 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-red-500/10"
                >
                  <LogOut size={16} /> Log Out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  className="py-3 rounded-xl border border-white/20 text-white font-semibold text-center text-xs"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="py-3 rounded-xl bg-[#C5A059] text-navy font-bold text-center text-xs"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}