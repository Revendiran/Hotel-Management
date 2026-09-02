import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import GoogleIcon from '@/components/GoogleIcon';
import { Mail, Lock, Loader2, ArrowLeft, AlertCircle, BedDouble } from 'lucide-react';

const STAFF_ROLES = ['admin', 'manager', 'staff'];

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo') || '/guest-profile';
  const { refreshProfile } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGuestLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Authenticate with Supabase
      const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authErr) throw authErr;

      // 2. Query user role from database
      const { data: profileData, error: profErr } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', authData.user.id)
        .maybeSingle();

      if (profErr) throw profErr;

      const userRole = profileData?.role || 'guest';
      const isStaffUser = STAFF_ROLES.includes(userRole);

      // 3. Block staff from logging into guest portal
      if (isStaffUser) {
        await supabase.auth.signOut();
        throw new Error('Access restricted: Hotel staff and managers must sign in through the Staff Console.');
      }

      if (refreshProfile) await refreshProfile();

      const safeTarget = returnTo.startsWith('/admin') ? '/guest-profile' : returnTo;
      navigate(safeTarget, { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}${returnTo.startsWith('/admin') ? '/guest-profile' : returnTo}`,
        },
      });
    } catch (err) {
      setError(err.message || 'Google sign-in failed');
    }
  };

  return (
    <div className="min-h-screen bg-sand/30 flex flex-col justify-center items-center px-5 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-navy/60 hover:text-navy transition-colors"
          >
            <ArrowLeft size={14} /> Return to Hotel Site
          </Link>
          <span className="text-[11px] px-2.5 py-1 rounded-md bg-white border border-sand text-navy/60 font-semibold font-mono">
            GUEST PORTAL
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-sand/80 shadow-xl p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-navy text-gold flex items-center justify-center font-display text-xl font-bold mx-auto mb-3 shadow-sm">
              S
            </div>
            <h1 className="font-display text-2xl font-bold text-navy">Welcome Back</h1>
            <p className="text-xs text-navy/60 mt-1">
              Sign in to manage your room reservations and invoices
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200 flex items-start gap-2 leading-relaxed">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogle}
            className="w-full py-3 rounded-xl border border-sand bg-white text-navy font-semibold text-xs hover:bg-sand/30 transition-all flex items-center justify-center gap-2 shadow-2xs mb-5"
          >
            <GoogleIcon className="w-4 h-4" /> Continue with Google
          </button>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-sand/70" />
            </div>
            <div className="relative flex justify-center text-[11px] uppercase">
              <span className="bg-white px-3 text-navy/40 font-medium">Or continue with email</span>
            </div>
          </div>

          <form onSubmit={handleGuestLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-navy/70 block mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/40" size={16} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand text-xs text-navy outline-none focus:border-gold transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-navy/70">Password</label>
                <Link to="/forgot-password" className="text-xs text-[#C5A059] font-medium hover:underline">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/40" size={16} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand text-xs text-navy outline-none focus:border-gold transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-navy text-white font-semibold text-xs hover:bg-navy/90 transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin text-gold" /> : 'Log In as Guest'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-sand/60 text-center">
            <p className="text-xs text-navy/60">
              New to Sangamam?{' '}
              <Link to="/register" className="text-navy font-bold hover:text-[#C5A059] transition-colors">
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-xs text-navy/50">
            Hotel Staff or Manager?{' '}
            <Link to="/admin-login" className="text-navy font-bold underline hover:text-[#C5A059]">
              Sign in to Staff Console
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}