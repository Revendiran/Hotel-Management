import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { X, Calendar, BedDouble, Users, ShieldCheck, Loader2 } from 'lucide-react';

const FALLBACK_ROOMS = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    name: 'Executive Deluxe Room',
    type: 'Deluxe King',
    base_tariff: 2200,
    available: true,
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    name: 'Sangamam Grand Suite',
    type: 'Suite',
    base_tariff: 3800,
    available: true,
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    name: 'Transit Standard Room',
    type: 'Single / Twin',
    base_tariff: 1500,
    available: true,
  },
];

export default function BookingModal({ room, query, onClose }) {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [selectedRoomId, setSelectedRoomId] = useState(room?.id || '');
  const [bookingMode, setBookingMode] = useState('Nightly');
  const [checkIn, setCheckIn] = useState(query?.checkIn || new Date().toISOString().split('T')[0]);
  const [checkOut, setCheckOut] = useState(
    query?.checkOut || new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [numGuests, setNumGuests] = useState(query?.guests || 1);
  const [extraBed, setExtraBed] = useState(false);
  const [guestName, setGuestName] = useState(profile?.full_name || '');
  const [guestPhone, setGuestPhone] = useState(profile?.phone || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [companyName, setCompanyName] = useState(profile?.company_name || '');
  const [gstin, setGstin] = useState(profile?.gstin || '');
  const [paymentChoice, setPaymentChoice] = useState('Pay at Hotel');

  useEffect(() => {
    supabase
      .from('rooms')
      .select('*')
      .eq('available', true)
      .order('base_tariff', { ascending: true })
      .then(({ data, error: fetchError }) => {
        if (fetchError || !data || data.length === 0) {
          setRooms(FALLBACK_ROOMS);
          if (!selectedRoomId) setSelectedRoomId(room?.id || FALLBACK_ROOMS[0].id);
        } else {
          setRooms(data);
          if (!selectedRoomId) setSelectedRoomId(room?.id || data[0].id);
        }
      })
      .catch(() => {
        setRooms(FALLBACK_ROOMS);
        if (!selectedRoomId) setSelectedRoomId(room?.id || FALLBACK_ROOMS[0].id);
      })
      .finally(() => setLoadingRooms(false));
  }, [room, selectedRoomId]);

  const activeRoom = useMemo(() => {
    return rooms.find((r) => r.id === selectedRoomId) || room || rooms[0] || FALLBACK_ROOMS[0];
  }, [rooms, selectedRoomId, room]);

  const { nights, roomTotal, gstAmount, grandTotal } = useMemo(() => {
    const baseTariff = Number(activeRoom?.base_tariff || 2000);
    let base = 0;
    let n = 1;

    if (bookingMode === 'Nightly') {
      const d1 = new Date(checkIn);
      const d2 = new Date(checkOut);
      const diffTime = Math.max(86400000, d2 - d1);
      n = Math.round(diffTime / 86400000);
      base = baseTariff * n;
    } else if (bookingMode === '6-Hour Day-Use') {
      base = Math.round(baseTariff * 0.5);
    } else if (bookingMode === '12-Hour Day-Use') {
      base = Math.round(baseTariff * 0.75);
    }

    if (extraBed) {
      base += 500 * (bookingMode === 'Nightly' ? n : 1);
    }

    const gst = Math.round(base * 0.12);
    return {
      nights: n,
      roomTotal: base,
      gstAmount: gst,
      grandTotal: base + gst,
    };
  }, [activeRoom, bookingMode, checkIn, checkOut, extraBed]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!guestName.trim() || !guestPhone.trim()) {
      setError('Guest name and mobile number are required.');
      return;
    }

    setSubmitting(true);
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      const validRoomId = isUuid.test(activeRoom?.id) ? activeRoom.id : null;

      const payload = {
        user_id: user?.id || null,
        room_id: validRoomId,
        room_type: activeRoom?.name || activeRoom?.type || 'Standard Room',
        booking_mode: bookingMode,
        check_in: checkIn,
        check_out: bookingMode === 'Nightly' ? checkOut : checkIn,
        num_guests: Number(numGuests),
        extra_bed: Boolean(extraBed),
        guest_name: guestName.trim(),
        guest_phone: guestPhone.trim(),
        guest_email: guestEmail.trim() || null,
        company_name: companyName.trim() || null,
        gstin: gstin.trim() || null,
        payment_choice: paymentChoice,
        total_amount: grandTotal,
        status: paymentChoice === 'Paid Online' ? 'Confirmed' : 'Pending',
      };

      const { data, error: insertError } = await supabase
        .from('bookings')
        .insert([payload])
        .select()
        .single();

      if (insertError) throw insertError;

      onClose();
      navigate(`/booking-confirmation?id=${data.id}`);
    } catch (err) {
      setError(err.message || 'Could not complete reservation. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-sand overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-navy px-6 py-5 text-white flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">Reserve Your Stay</h2>
            <p className="text-xs text-white/60 mt-0.5">Sangamam Residency · Direct Reservation</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
            {error}
          </div>
        )}

        {loadingRooms ? (
          <div className="py-20 text-center text-navy/40 flex items-center justify-center gap-2">
            <Loader2 className="animate-spin" size={20} /> Loading room options…
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-navy/50">1. Room & Stay Type</label>
              <div className="mt-2 grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-navy/70 font-medium">Room Category</label>
                  <select
                    value={selectedRoomId}
                    onChange={(e) => setSelectedRoomId(e.target.value)}
                    className="mt-1 w-full px-3 py-2.5 rounded-xl border border-sand bg-white text-sm text-navy outline-none focus:border-gold"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} (₹{r.base_tariff}/night)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-navy/70 font-medium">Booking Mode</label>
                  <select
                    value={bookingMode}
                    onChange={(e) => setBookingMode(e.target.value)}
                    className="mt-1 w-full px-3 py-2.5 rounded-xl border border-sand bg-white text-sm text-navy outline-none focus:border-gold"
                  >
                    <option value="Nightly">Nightly Stay</option>
                    <option value="6-Hour Day-Use">6-Hour Transit Day-Use</option>
                    <option value="12-Hour Day-Use">12-Hour Transit Day-Use</option>
                  </select>
                </div>
              </div>

              <div className="mt-3 grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-navy/70 font-medium">Check-In</label>
                  <input
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => {
                      setCheckIn(e.target.value);
                      if (new Date(e.target.value) >= new Date(checkOut)) {
                        const nextDay = new Date(new Date(e.target.value).getTime() + 86400000);
                        setCheckOut(nextDay.toISOString().split('T')[0]);
                      }
                    }}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold"
                  />
                </div>
                {bookingMode === 'Nightly' && (
                  <div>
                    <label className="text-xs text-navy/70 font-medium">Check-Out</label>
                    <input
                      type="date"
                      required
                      min={checkIn}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold"
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs text-navy/70 font-medium">Guests</label>
                  <select
                    value={numGuests}
                    onChange={(e) => setNumGuests(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-sand bg-white text-sm text-navy outline-none focus:border-gold"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} Guest{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3">
                <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-navy">
                  <input
                    type="checkbox"
                    checked={extraBed}
                    onChange={(e) => setExtraBed(e.target.checked)}
                    className="rounded border-sand text-navy focus:ring-gold"
                  />
                  Add Extra Bed (+₹500)
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-sand/60">
              <label className="text-xs font-semibold uppercase tracking-wider text-navy/50">2. Primary Guest Information</label>
              <div className="mt-2 grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-navy/70 font-medium">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="text-xs text-navy/70 font-medium">Mobile Phone *</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="text-xs text-navy/70 font-medium">Email Address</label>
                  <input
                    type="email"
                    placeholder="john@example.com"
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div className="mt-3 grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-navy/50">Company Name (Optional)</label>
                  <input
                    type="text"
                    placeholder="Sangamam Traders"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="text-xs text-navy/50">GSTIN (Optional)</label>
                  <input
                    type="text"
                    placeholder="33AAAAA0000A1Z5"
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value.toUpperCase())}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-sand/60 bg-sand/20 -mx-6 px-6 py-4">
              <div className="grid sm:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-navy/50">3. Payment Preference</label>
                  <div className="mt-2 space-y-1.5">
                    {['Pay at Hotel', '20% Advance Token', 'Paid Online'].map((option) => (
                      <label key={option} className="flex items-center gap-2 text-xs font-medium text-navy cursor-pointer">
                        <input
                          type="radio"
                          name="paymentOption"
                          value={option}
                          checked={paymentChoice === option}
                          onChange={(e) => setPaymentChoice(e.target.value)}
                          className="text-navy focus:ring-gold"
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-4 border border-sand/60 space-y-1 text-xs">
                  <div className="flex justify-between text-navy/60">
                    <span>Room charges ({bookingMode})</span>
                    <span>₹{roomTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-navy/60">
                    <span>GST (12%)</span>
                    <span>₹{gstAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-bold text-navy text-sm pt-2 border-t border-sand/50">
                    <span>Total Payable</span>
                    <span className="text-gold font-display text-base">₹{grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl border border-sand bg-white text-navy font-semibold text-sm hover:bg-sand/40 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 rounded-xl bg-navy text-white font-semibold text-sm hover:bg-navy/90 transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />} Confirm & Reserve
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}