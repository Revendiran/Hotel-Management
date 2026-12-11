import React, { useEffect, useState } from 'react';
import { supabase } from '@/api/supabaseClient';
import { Search, Loader2 } from 'lucide-react';

const STATUSES = ['Pending', 'Confirmed', 'Checked-In', 'Checked-Out', 'Cancelled'];

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200)
      .then(({ data, error }) => {
        if (error) setErrorMsg('Failed to load bookings.');
        else setBookings(data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = query.trim()
    ? bookings.filter(b => b.guest_name?.toLowerCase().includes(query.toLowerCase()) || b.guest_phone?.includes(query))
    : bookings;

  const updateStatus = async (id, status) => {
    setUpdating(id);
    setErrorMsg(null);
    try {
      const { data, error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setBookings(bs => bs.map(b => b.id === id ? data : b));
    } catch (e) {
      setErrorMsg('Could not update booking status.');
    } finally {
      setUpdating(null);
    }
  };

  const badge = (s) => ({
    Pending: 'bg-amber-100 text-amber-700', Confirmed: 'bg-blue-100 text-blue-700',
    'Checked-In': 'bg-green-100 text-green-700', 'Checked-Out': 'bg-sand text-navy/60',
    Cancelled: 'bg-red-100 text-red-700',
  }[s] || 'bg-sand text-navy/60');

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-navy">Booking Manager</h1>
      <p className="text-navy/50 text-sm mt-1">View, search, and update reservation statuses.</p>

      {errorMsg && (
        <div className="mt-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">
          {errorMsg}
        </div>
      )}

      <div className="mt-5 relative max-w-md">
        <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/40" />
        <input 
          value={query} 
          onChange={e => setQuery(e.target.value)} 
          placeholder="Search by guest name or phone…"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand bg-white text-sm outline-none focus:border-gold" 
        />
      </div>

      <div className="mt-5 bg-white rounded-2xl border border-sand/60 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-navy/40">Loading bookings…</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-navy/40 text-sm">No bookings found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-sand/40 text-navy/60 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">Guest</th>
                  <th className="text-left px-5 py-3 font-semibold">Room</th>
                  <th className="text-left px-5 py-3 font-semibold">Dates</th>
                  <th className="text-left px-5 py-3 font-semibold">Mode</th>
                  <th className="text-left px-5 py-3 font-semibold">Total</th>
                  <th className="text-left px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(b => (
                  <tr key={b.id} className="border-t border-sand/50 hover:bg-sand/20">
                    <td className="px-5 py-3">
                      <div className="font-medium text-navy">{b.guest_name}</div>
                      <div className="text-xs text-navy/50">{b.guest_phone}</div>
                    </td>
                    <td className="px-5 py-3 text-navy/70">{b.room_type}</td>
                    <td className="px-5 py-3 text-navy/70 whitespace-nowrap">{b.check_in} → {b.check_out}</td>
                    <td className="px-5 py-3 text-navy/70">{b.booking_mode}</td>
                    <td className="px-5 py-3 font-medium text-navy">₹{(Number(b.total_amount) || 0).toLocaleString('en-IN')}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${badge(b.status)}`}>{b.status}</span>
                        <select
                          value={b.status}
                          disabled={updating === b.id}
                          onChange={e => updateStatus(b.id, e.target.value)}
                          className="text-xs border border-sand rounded-md px-1.5 py-1 text-navy outline-none focus:border-gold disabled:opacity-50">
                          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        {updating === b.id && <Loader2 size={13} className="animate-spin text-navy/40" />}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}