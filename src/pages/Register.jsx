import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import GoogleIcon from '@/components/GoogleIcon';
import { User, Mail, Lock, Loader2, ShieldCheck, ArrowLeft } from 'lucide-react';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { toast } from 'sonner';

export default function Register() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showOtp, setShowOtp] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      let data;
      if (signUp) {
        data = await signUp(email, password, fullName);
      } else {
        const res = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { full_name: fullName.trim(), role: 'guest' } },
        });
        if (res.error) throw res.error;
        data = res.data;
      }

      if (data?.user && !data?.session) {
        setShowOtp(true);
        toast.info('Verification code sent to your email.');
      } else {
        toast.success('Account created successfully!');
        navigate('/guest-profile');
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    setError('');
    setLoading(true);
    try {
      const { error: verifyError } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otpCode.trim(),
        type: 'signup',
      });
      if (verifyError) throw verifyError;
      toast.success('Email verified successfully!');
      navigate('/guest-profile');
    } catch (err) {
      setError(err.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/guest-profile` },
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setError(err.message || 'Google sign-up failed.');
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
            <ArrowLeft size={14} /> Back to Hotel Site
          </Link>
          <span className="text-[11px] px-2.5 py-1 rounded-md bg-white border border-sand text-navy/60 font-semibold">
            SIGN UP
          </span>
        </div>

        <div className="bg-white rounded-3xl border border-sand/80 shadow-xl p-8">
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-navy text-gold flex items-center justify-center font-display text-xl font-bold mx-auto mb-3 shadow-sm">
              S
            </div>
            <h1 className="font-display text-2xl font-bold text-navy">
              {showOtp ? 'Verify Email' : 'Create Guest Account'}
            </h1>
            <p className="text-xs text-navy/60 mt-1">
              {showOtp ? `Enter the 6-digit code sent to ${email}` : 'Direct bookings and easy stay records'}
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 text-red-700 text-xs border border-red-200">
              {error}
            </div>
          )}

          {showOtp ? (
            <div className="space-y-6">
              <div className="flex justify-center">
                <InputOTP
                  maxLength={6}
                  value={otpCode}
                  onChange={(val) => {
                    setOtpCode(val);
                    if (error) setError('');
                  }}
                  autoFocus
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              <button
                type="button"
                onClick={handleVerify}
                disabled={loading || otpCode.length < 6}
                className="w-full py-3.5 rounded-xl bg-navy text-white font-semibold text-sm hover:bg-navy/90 transition-colors flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                Verify & Continue
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                className="w-full py-3 rounded-xl border border-sand bg-white text-navy font-semibold text-xs hover:bg-sand/30 transition-all flex items-center justify-center gap-2 shadow-2xs mb-5"
              >
                <GoogleIcon className="w-4 h-4" /> Sign up with Google
              </button>

              <div className="relative mb-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-sand/70" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase">
                  <span className="bg-white px-3 text-navy/40 font-medium">Or register with email</span>
                </div>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-navy/70">Full Name</label>
                  <div className="relative mt-1">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/40" size={16} />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-navy/70">Email Address</label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/40" size={16} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-navy/70">Password</label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/40" size={16} />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-navy/70">Confirm Password</label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/40" size={16} />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-navy text-white font-semibold text-sm hover:bg-navy/90 transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : 'Create Account'}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-sand/60 text-center">
                <p className="text-xs text-navy/60">
                  Already have an account?{' '}
                  <Link to="/login" className="text-navy font-bold hover:text-gold transition-colors">
                    Log in
                  </Link>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}