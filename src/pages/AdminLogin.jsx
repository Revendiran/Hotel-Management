import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { ShieldCheck, Lock, Mail, Loader2, ArrowLeft, AlertCircle, Building2 } from 'lucide-react';

const STAFF_ROLES = ['admin', 'manager', 'staff'];

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { refreshProfile } = useAuth();
  const from = location.state?.from?.pathname || '/admin-dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Sign in through Supabase
      const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authErr) throw authErr;

      // 2. Fetch and verify role directly from the database
      const { data: profileData, error: profErr } = await supabase
        .from('profiles')
        .select('role, full_name')
        .eq('id', authData.user.id)
        .maybeSingle();

      if (profErr) throw profErr;

      const userRole = profileData?.role || 'guest';
      const isStaffOrAdmin = STAFF_ROLES.includes(userRole);

      if (!isStaffOrAdmin) {
        // Sign out unauthorized guest immediately to prevent session leakage
        await supabase.auth.signOut();
        throw new Error('Access restricted: This terminal is strictly for hotel staff and managers. Please use the guest login.');
      }

      if (refreshProfile) await refreshProfile();
      navigate(from.startsWith('/admin') ? from : '/admin-dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Staff authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] flex flex-col justify-center items-center px-5 py-12 relative overflow-hidden">
      {/* Ambient Glows */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-[#C5A059]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-900/20 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} /> Back to Guest Site
          </Link>
          <span className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 text-[#C5A059] border border-slate-700 font-mono font-bold">
            STAFF CONSOLE
          </span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-md">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-navy to-slate-800 border border-slate-700 flex items-center justify-center mx-auto mb-4 text-[#C5A059] shadow-lg">
              <Building2 size={28} />
            </div>
            <h1 className="text-xl font-bold text-white tracking-wide">Sangamam Management Console</h1>
            <p className="text-xs text-slate-400 mt-1">Front desk, inventory, and operations sign-in</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-950/50 border border-red-800 text-red-300 text-xs flex items-start gap-2.5 leading-relaxed">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">Staff Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="staff@sangamam.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 outline-none focus:border-[#C5A059] transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-300">Password</label>
                <Link to="/forgot-password" className="text-[11px] text-[#C5A059] hover:underline">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder:text-slate-600 outline-none focus:border-[#C5A059] transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-[#C5A059] to-yellow-600 text-navy font-bold text-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin text-navy" /> : <ShieldCheck size={16} />}
              Authenticate & Launch
            </button>
          </form>
        </div>

        <div className="text-center mt-6">
          <p className="text-xs text-slate-500">
            Are you a staying guest?{' '}
            <Link to="/login" className="text-slate-300 font-semibold hover:underline">
              Guest Log In here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}