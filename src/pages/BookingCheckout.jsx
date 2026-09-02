import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ShieldCheck, CreditCard, Lock, CheckCircle2, ArrowLeft, Loader2 } from 'lucide-react';

export default function BookingCheckout() {
  const [params] = useSearchParams();
  const id = params.get('id');
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState('UPI');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!id) { navigate('/'); return; }
    supabase.from('bookings').select('*').eq('id', id).single()
      .then(({ data }) => setBooking(data))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handlePay = async () => {
    setProcessing(true);
    await supabase.from('bookings').update({ status: 'Confirmed', payment_choice: `Paid Online (${method})` }).eq('id', id);
    setProcessing(false);
    navigate(`/booking-confirmation?id=${id}`);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-navy/50 font-medium">Preparing checkout…</div>;

  return (
    <div className="min-h-screen bg-sand/30">
      <Navbar />
      <div className="pt-28 pb-16 max-w-3xl mx-auto px-5">
        <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-navy/60 hover:text-navy mb-6"><ArrowLeft size={14} /> Cancel & Home</Link>
        <div className="bg-white rounded-3xl border border-sand/70 p-6 lg:p-8 shadow-sm space-y-6">
          <div className="border-b border-sand pb-4">
            <span className="text-gold text-xs font-bold uppercase tracking-widest">Final Step</span>
            <h1 className="font-display text-2xl font-bold text-navy mt-1">Review & Confirm Stay</h1>
          </div>

          <div className="bg-sand/20 rounded-2xl p-5 space-y-2 text-sm text-navy/80">
            <div className="flex justify-between"><span className="text-navy/50">Guest Name</span><span className="font-semibold text-navy">{booking.guest_name}</span></div>
            <div className="flex justify-between"><span className="text-navy/50">Room Type</span><span className="font-semibold text-navy">{booking.room_type}</span></div>
            <div className="flex justify-between"><span className="text-navy/50">Dates</span><span className="font-semibold text-navy">{booking.check_in} → {booking.check_out}</span></div>
            <div className="flex justify-between pt-2 border-t border-sand text-base font-bold text-navy">
              <span>Total Payable</span><span className="text-gold font-display text-xl">₹{(Number(booking.total_amount) || 0).toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-navy/50">Select Payment Method</label>
            <div className="grid sm:grid-cols-3 gap-3 mt-3">
              {['UPI (GPay / PhonePe)', 'Credit / Debit Card', 'Net Banking'].map(opt => (
                <label key={opt} className={`p-4 rounded-2xl border cursor-pointer text-xs font-semibold flex flex-col justify-between transition-all ${method === opt ? 'border-navy bg-navy text-white' : 'border-sand bg-white text-navy'}`}>
                  <input type="radio" name="payMethod" value={opt} checked={method === opt} onChange={e => setMethod(e.target.value)} className="sr-only" />
                  <span>{opt}</span>
                  <ShieldCheck size={16} className={`mt-2 ${method === opt ? 'text-gold' : 'text-navy/30'}`} />
                </label>
              ))}
            </div>
          </div>

          <button onClick={handlePay} disabled={processing} className="w-full py-4 rounded-xl bg-navy text-white font-bold text-sm hover:bg-navy/90 flex items-center justify-center gap-2 shadow-sm">
            {processing ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />} Pay ₹{(Number(booking.total_amount) || 0).toLocaleString('en-IN')} & Confirm
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
}