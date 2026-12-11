import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { 
  Download, 
  User, 
  Phone, 
  Mail, 
  Save, 
  Loader2, 
  Check, 
  CalendarClock, 
  ArrowLeft, 
  RefreshCw, 
  LogOut,
  BedDouble,
  Receipt
} from 'lucide-react';
import jsPDF from 'jspdf';

const STAFF_ROLES = ['admin', 'manager', 'staff'];

export default function GuestProfile() {
  const navigate = useNavigate();
  const { user, profile, role, isStaff, isLoadingAuth, refreshProfile, logout } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contact, setContact] = useState({ full_name: '', phone: '', email: '' });
  const [savingContact, setSavingContact] = useState(false);
  const [contactSaved, setContactSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const detectedRole = String(profile?.role || role || user?.user_metadata?.role || '').toLowerCase().trim();
  const isStaffAccount = isStaff || STAFF_ROLES.includes(detectedRole);

  // Redirection fail-safe
  useEffect(() => {
    if (!isLoadingAuth && isStaffAccount) {
      navigate('/admin-dashboard', { replace: true });
    }
  }, [isLoadingAuth, isStaffAccount, navigate]);

  const fetchBookings = useCallback(async (userId, userEmail) => {
    if (!userId) {
      setLoading(false);
      return;
    }

    try {
      let query = supabase.from('bookings').select('*');

      if (userEmail) {
        query = query.or(`user_id.eq.${userId},guest_email.eq.${userEmail}`);
      } else {
        query = query.eq('user_id', userId);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (err) {
      console.error('Failed to load guest bookings:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && !isStaffAccount) {
      setContact({
        full_name: profile?.full_name || user.user_metadata?.full_name || '',
        phone: profile?.phone || '',
        email: user.email || '',
      });
      fetchBookings(user.id, user.email);
    } else {
      setLoading(false);
    }
  }, [user, profile, isStaffAccount, fetchBookings]);

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-sand/30 flex items-center justify-center text-navy/50 gap-2">
        <Loader2 className="animate-spin text-[#C5A059]" size={24} />
        <span className="text-sm font-semibold">Verifying guest credentials…</span>
      </div>
    );
  }

  // Hard stop: Staff or Admin users cannot view this page
  if (isStaffAccount) {
    return <Navigate to="/admin-dashboard" replace />;
  }

  const today = new Date().toISOString().split('T')[0];
  const upcoming = bookings.filter(
    (b) => b.check_out >= today && b.status !== 'Cancelled' && b.status !== 'Checked-Out'
  );
  const past = bookings.filter(
    (b) => b.check_out < today || b.status === 'Checked-Out' || b.status === 'Cancelled'
  );

  const saveContact = async () => {
    if (!user) return;
    setSavingContact(true);
    setErrorMsg(null);
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            email: user.email,
            full_name: contact.full_name.trim(),
            phone: contact.phone.trim() || null,
          },
          { onConflict: 'id' }
        );

      if (error) throw error;
      if (refreshProfile) await refreshProfile();
      setContactSaved(true);
      setTimeout(() => setContactSaved(false), 2500);
    } catch (e) {
      setErrorMsg(e.message || 'Could not update profile details.');
    } finally {
      setSavingContact(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const downloadInvoice = (b) => {
    const doc = new jsPDF();
    const total = Number(b.total_amount) || 0;
    const gst = Math.round((total * 0.12) / 1.12);
    const base = total - gst;

    doc.setFillColor(26, 34, 56);
    doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(197, 160, 89);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text('Sangamam Residency', 14, 18);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Erode, Tamil Nadu 638001  ·  GSTIN: 33ABCDE1234F1Z5', 14, 24);

    doc.setTextColor(26, 34, 56);
    doc.setFontSize(13);
    doc.setFont('helvetica', 'bold');
    doc.text('Tax Invoice', 14, 42);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(`Invoice #: INV-${(b.id || '').slice(0, 8).toUpperCase()}`, 14, 52);
    doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 14, 58);
    doc.text(`Guest: ${b.guest_name || contact.full_name || 'Valued Guest'}`, 14, 68);
    doc.text(`Mobile: ${b.guest_phone || contact.phone || '—'}`, 14, 74);
    if (b.guest_email || user?.email) doc.text(`Email: ${b.guest_email || user?.email}`, 14, 80);
    if (b.company_name) doc.text(`Company: ${b.company_name}`, 14, 86);
    if (b.gstin) doc.text(`GSTIN: ${b.gstin}`, 14, 92);

    doc.text(`Room: ${b.room_type || 'Executive Deluxe'}`, 120, 68);
    doc.text(`Mode: ${b.booking_mode || 'Nightly'}`, 120, 74);
    doc.text(`Check-in: ${b.check_in}`, 120, 80);
    doc.text(`Check-out: ${b.check_out}`, 120, 86);

    let y = 105;
    doc.setFillColor(245, 240, 230);
    doc.rect(14, y, 182, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('Description', 16, y + 7);
    doc.text('Amount (Rs.)', 160, y + 7);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.text(`Room charges — ${b.room_type || 'Standard'} (${b.booking_mode || 'Nightly'})`, 16, y);
    doc.text(base.toLocaleString('en-IN'), 160, y);
    y += 8;
    if (b.extra_bed) {
      doc.text('Extra bed charge', 16, y);
      doc.text('500', 160, y);
      y += 8;
    }
    doc.text('GST @ 12%', 16, y);
    doc.text(gst.toLocaleString('en-IN'), 160, y);
    y += 6;
    doc.line(14, y, 196, y);
    y += 8;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.text('Total Paid / Due', 16, y);
    doc.text(`Rs. ${total.toLocaleString('en-IN')}`, 150, y);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(`Payment Choice: ${b.payment_choice || 'Pay at Hotel'}`, 14, y + 14);
    doc.text('Thank you for choosing Sangamam Residency.', 14, y + 20);

    doc.save(`Invoice-${(b.id || '').slice(0, 8)}.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-sand/30 flex items-center justify-center text-navy/50 gap-2">
        <Loader2 className="animate-spin text-[#C5A059]" size={24} />
        <span className="text-sm font-semibold">Loading your reservations…</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand/30 pb-16">
      <div className="max-w-4xl mx-auto px-5 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-5">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-navy/70 hover:text-navy transition-colors"
          >
            <ArrowLeft size={14} /> Back to Hotel Overview
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => user && fetchBookings(user.id, user.email)}
              className="inline-flex items-center gap-1.5 text-xs text-navy/70 hover:text-navy bg-white px-3 py-1.5 rounded-xl border border-sand shadow-2xs transition-colors"
            >
              <RefreshCw size={13} /> Refresh
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-xs text-red-600 hover:text-red-700 bg-white px-3 py-1.5 rounded-xl border border-red-200 hover:bg-red-50 shadow-2xs transition-colors"
            >
              <LogOut size={13} /> Log Out
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-sand/80 p-6 sm:p-8 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-navy text-gold flex items-center justify-center text-xl font-bold font-display shadow-sm">
                {(contact.full_name || user?.email || 'G')[0].toUpperCase()}
              </div>
              <div>
                <h1 className="font-display text-xl font-bold text-navy">
                  {contact.full_name || 'Guest Profile'}
                </h1>
                <p className="text-xs text-navy/50 mt-0.5">{user?.email}</p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-sand/60">
            <h3 className="font-semibold text-navy text-xs uppercase tracking-wider mb-3">
              Contact & Guest Details
            </h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-navy/60 flex items-center gap-1">
                  <User size={12} /> Full Name
                </label>
                <input
                  value={contact.full_name}
                  onChange={(e) => setContact({ ...contact, full_name: e.target.value })}
                  placeholder="e.g. Ramesh Kumar"
                  className="mt-1 w-full px-3.5 py-2 rounded-xl border border-sand text-xs text-navy outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-navy/60 flex items-center gap-1">
                  <Phone size={12} /> Mobile Number
                </label>
                <input
                  value={contact.phone}
                  onChange={(e) => setContact({ ...contact, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="mt-1 w-full px-3.5 py-2 rounded-xl border border-sand text-xs text-navy outline-none focus:border-gold"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-navy/60 flex items-center gap-1">
                  <Mail size={12} /> Registered Email
                </label>
                <input
                  value={contact.email}
                  disabled
                  className="mt-1 w-full px-3.5 py-2 rounded-xl border border-sand text-xs text-navy/50 bg-sand/30 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={saveContact}
                disabled={savingContact}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-navy/90 disabled:opacity-50 transition-colors shadow-2xs"
              >
                {savingContact ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save Details
              </button>

              {contactSaved && (
                <span className="inline-flex items-center gap-1 text-emerald-700 text-xs font-semibold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  <Check size={14} /> Profile Saved
                </span>
              )}

              {errorMsg && (
                <span className="text-red-600 text-xs font-medium">{errorMsg}</span>
              )}
            </div>
          </div>
        </div>

        <BookingsSection
          title="Upcoming Stays"
          icon={<CalendarClock size={16} className="text-gold" />}
          bookings={upcoming}
          onInvoice={downloadInvoice}
          emptyText="You have no upcoming reservations. Book your next stay with us anytime."
        />

        <BookingsSection
          title="Stay History"
          icon={<Receipt size={16} className="text-navy/50" />}
          bookings={past}
          onInvoice={downloadInvoice}
          emptyText="No previous stay history found."
        />
      </div>
    </div>
  );
}

function BookingsSection({ title, icon, bookings, onInvoice, emptyText }) {
  const getBadgeStyle = (status) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Confirmed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Checked-In':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Checked-Out':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-sand text-navy/70 border-sand';
    }
  };

  return (
    <div className="mt-6 bg-white rounded-3xl border border-sand/80 p-6 sm:p-8 shadow-sm">
      <h3 className="font-display font-bold text-navy text-base flex items-center gap-2 mb-4">
        {icon} {title}
      </h3>

      {bookings.length === 0 ? (
        <div className="text-center py-8 text-navy/40 text-xs bg-sand/10 rounded-2xl border border-sand/40">
          <BedDouble size={24} className="mx-auto text-sand mb-1.5" />
          <p>{emptyText}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-sand/10 border border-sand/60 hover:bg-sand/20 transition-colors"
            >
              <div>
                <div className="text-sm font-bold text-navy">
                  {b.room_type || 'Executive Room'} · <span className="font-normal text-xs text-navy/60">{b.booking_mode || 'Nightly'}</span>
                </div>
                <div className="text-xs text-navy/50 mt-0.5">
                  Check-in: <strong>{b.check_in}</strong> → Check-out: <strong>{b.check_out}</strong>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <div className="text-right">
                  <div className="text-sm font-bold text-navy">
                    ₹{(Number(b.total_amount) || 0).toLocaleString('en-IN')}
                  </div>
                </div>

                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${getBadgeStyle(b.status)}`}>
                  {b.status}
                </span>

                <button
                  type="button"
                  onClick={() => onInvoice(b)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand bg-white text-navy text-xs font-semibold hover:bg-sand/40 transition-colors shadow-2xs"
                >
                  <Download size={13} className="text-[#C5A059]" /> Tax Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}