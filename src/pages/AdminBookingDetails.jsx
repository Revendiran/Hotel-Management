import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { ArrowLeft, User, Phone, Mail, Building, Calendar, BedDouble, Shield, CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function AdminBookingDetails() {
  const [params] = useSearchParams();
  const id = params.get('id');
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase.from('bookings').select('*').eq('id', id).single()
      .then(({ data }) => setBooking(data))
      .finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (status) => {
    setUpdating(true);
    const { data } = await supabase.from('bookings').update({ status }).eq('id', id).select().single();
    setBooking(data);
    setUpdating(false);
  };

  if (loading) return <div className="p-10 text-navy/50">Loading reservation file…</div>;
  if (!booking) return <div className="p-10 text-navy">Reservation not found. <Link to="/admin-bookings" className="text-gold underline">Return</Link></div>;

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-semibold text-navy/60 hover:text-navy">
          <ArrowLeft size={16} /> Back to Dashboard
        </button>
        <div className="flex items-center gap-2">
          {booking.status !== 'Checked-In' && booking.status !== 'Cancelled' && (
            <button onClick={() => updateStatus('Checked-In')} disabled={updating}
              className="px-4 py-2 rounded-xl bg-green-600 text-white text-xs font-semibold hover:bg-green-700">
              Check-In Guest
            </button>
          )}
          {booking.status === 'Checked-In' && (
            <button onClick={() => updateStatus('Checked-Out')} disabled={updating}
              className="px-4 py-2 rounded-xl bg-navy text-white text-xs font-semibold hover:bg-navy/90">
              Check-Out Guest
            </button>
          )}
          {booking.status !== 'Cancelled' && booking.status !== 'Checked-Out' && (
            <button onClick={() => updateStatus('Cancelled')} disabled={updating}
              className="px-4 py-2 rounded-xl border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50">
              Cancel Booking
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-sand/70 p-6 shadow-sm grid md:grid-cols-2 gap-8">
        <div>
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-sand text-navy font-bold uppercase">Ref: {booking.id.slice(0, 8)}</span>
          <h2 className="font-display text-2xl font-bold text-navy mt-3">{booking.guest_name}</h2>
          
          <div className="mt-4 space-y-2 text-sm text-navy/70">
            <div className="flex items-center gap-2"><Phone size={14} className="text-gold" /> {booking.guest_phone}</div>
            {booking.guest_email && <div className="flex items-center gap-2"><Mail size={14} className="text-gold" /> {booking.guest_email}</div>}
            {booking.company_name && <div className="flex items-center gap-2"><Building size={14} className="text-gold" /> {booking.company_name}</div>}
            {booking.gstin && <div className="text-xs font-mono font-semibold text-navy/50">GSTIN: {booking.gstin}</div>}
          </div>
        </div>

        <div className="bg-sand/20 rounded-2xl p-5 space-y-3 text-sm">
          <div className="flex justify-between pb-2 border-b border-sand">
            <span className="text-navy/50">Room Category</span>
            <span className="font-semibold text-navy">{booking.room_type}</span>
          </div>
          <div className="flex justify-between pb-2 border-b border-sand">
            <span className="text-navy/50">Dates</span>
            <span className="font-semibold text-navy">{booking.check_in} → {booking.check_out}</span>
          </div>
          <div className="flex justify-between pb-2 border-b border-sand">
            <span className="text-navy/50">Mode</span>
            <span className="font-semibold text-navy">{booking.booking_mode}</span>
          </div>
          <div className="flex justify-between pb-2 border-b border-sand">
            <span className="text-navy/50">Payment Choice</span>
            <span className="font-semibold text-navy">{booking.payment_choice}</span>
          </div>
          <div className="flex justify-between pt-1">
            <span className="font-bold text-navy">Total Billed</span>
            <span className="font-display text-xl font-bold text-gold">₹{(Number(booking.total_amount) || 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}