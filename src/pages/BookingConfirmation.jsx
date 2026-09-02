import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { Check, CalendarDays, BedDouble, Receipt, Printer, ArrowLeft, Loader2 } from 'lucide-react';

export default function BookingConfirmation() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!id) { setError(true); setLoading(false); return; }
    
    supabase
      .from('bookings')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error: fetchErr }) => {
        if (fetchErr || !data) setError(true);
        else setBooking(data);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-sand/30 flex items-center justify-center">
      <Loader2 className="animate-spin text-navy/40" />
    </div>
  );

  if (error || !booking) return (
    <div className="min-h-screen bg-sand/30 flex items-center justify-center px-5">
      <div className="text-center max-w-md">
        <Receipt className="mx-auto text-navy/30 mb-3" size={40} />
        <h1 className="font-display text-xl font-bold text-navy">Booking not found</h1>
        <p className="mt-2 text-navy/60 text-sm">We couldn't locate this reservation. Please contact the front desk if you need help.</p>
        <Link to="/" className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold"><ArrowLeft size={16} /> Back to home</Link>
      </div>
    </div>
  );

  const payStatus = booking.payment_choice === 'Pay at Hotel'
    ? 'Due at hotel'
    : booking.payment_choice === '20% Advance Token'
      ? 'Token pending'
      : 'Paid online';

  const nights = booking.booking_mode === 'Nightly'
    ? Math.max(1, Math.round((new Date(booking.check_out) - new Date(booking.check_in)) / 86400000))
    : null;
  const hours = booking.booking_mode === '6-Hour Day-Use' ? 6 : booking.booking_mode === '12-Hour Day-Use' ? 12 : null;

  return (
    <div className="min-h-screen bg-sand/30 py-10 px-5">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-navy/60 hover:text-navy text-sm"><ArrowLeft size={16} /> Home</Link>
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-sand bg-white text-navy text-sm font-medium hover:bg-sand/40 transition-colors"><Printer size={15} /> Print</button>
        </div>

        <div className="bg-white rounded-2xl border border-sand/60 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <Check className="text-green-600" size={32} />
          </div>
          <h1 className="font-display text-2xl font-bold text-navy">Booking Confirmed</h1>
          <p className="mt-2 text-navy/60 text-sm">Your reservation has been received. Our front desk will reach out shortly to finalise check-in.</p>
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sand/50 text-sm text-navy/80">
            Receipt Ref: <span className="font-mono font-semibold text-navy">{booking.id?.slice(0, 8).toUpperCase()}</span>
          </div>
        </div>

        <div className="mt-5 bg-white rounded-2xl border border-sand/60 p-6">
          <h2 className="font-display text-lg font-bold text-navy flex items-center gap-2"><CalendarDays size={18} className="text-gold" /> Stay Summary</h2>
          <div className="mt-4 grid sm:grid-cols-2 gap-4 text-sm">
            <Field label="Check-in" value={booking.check_in} />
            <Field label="Check-out" value={booking.check_out} />
            <Field label="Booking mode" value={booking.booking_mode} />
            <Field label="Duration" value={nights ? `${nights} night${nights > 1 ? 's' : ''}` : hours ? `${hours} hours` : '—'} />
            <Field label="Room type" value={<span className="flex items-center gap-1.5"><BedDouble size={14} /> {booking.room_type}</span>} />
            <Field label="Guests" value={`${booking.num_guests || 1}${booking.extra_bed ? ' + extra bed' : ''}`} />
          </div>
        </div>

        <div className="mt-5 grid sm:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-sand/60 p-6">
            <h3 className="font-semibold text-navy text-sm mb-3">Guest Details</h3>
            <div className="space-y-1.5 text-sm text-navy/70">
              <div>{booking.guest_name}</div>
              <div>{booking.guest_phone}</div>
              {booking.guest_email && <div>{booking.guest_email}</div>}
              {booking.company_name && <div className="pt-2 border-t border-sand/50 mt-2"><span className="text-navy/50">Company:</span> {booking.company_name}</div>}
              {booking.gstin && <div><span className="text-navy/50">GSTIN:</span> {booking.gstin}</div>}
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-sand/60 p-6">
            <h3 className="font-semibold text-navy text-sm mb-3">Payment</h3>
            <div className="flex items-center justify-between text-sm">
              <span className="text-navy/60">Status</span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${payStatus === 'Paid online' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{payStatus}</span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-navy/60">Method</span>
              <span className="text-navy font-medium">{booking.payment_choice}</span>
            </div>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-sand/50">
              <span className="font-semibold text-navy">Total</span>
              <span className="font-display text-xl font-bold text-navy">₹{(booking.total_amount || 0).toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <Link to="/" className="flex-1 text-center px-5 py-3 rounded-xl border border-sand bg-white text-navy font-semibold text-sm hover:bg-sand/40 transition-colors">Back to Home</Link>
          <Link to="/guest-profile" className="flex-1 text-center px-5 py-3 rounded-xl bg-navy text-white font-semibold text-sm hover:bg-navy/90 transition-colors">View My Bookings</Link>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <div className="text-xs text-navy/50 uppercase tracking-wider">{label}</div>
      <div className="mt-0.5 text-navy font-medium">{value}</div>
    </div>
  );
}