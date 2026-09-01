import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { LogIn, LogOut, BedDouble, TrendingUp, Users } from 'lucide-react';

export default function AdminDashboard() {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([base44.entities.Booking.list('-created_date', 200), base44.entities.Room.list()])
      .then(([b, r]) => { setBookings(b); setRooms(r); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split('T')[0];

  const todaysCheckIns = bookings.filter(b => b.check_in === today && b.status !== 'Cancelled');
  const todaysCheckOuts = bookings.filter(b => b.check_out === today && b.status !== 'Cancelled');
  const inHouse = bookings.filter(b => b.status === 'Checked-In');
  const totalRooms = rooms.length;
  const occupiedCount = inHouse.length;
  const occupancyRate = totalRooms ? Math.round((occupiedCount / totalRooms) * 100) : 0;

  const revenueToday = bookings
    .filter(b => b.check_in === today && b.status !== 'Cancelled')
    .reduce((s, b) => s + (b.total_amount || 0), 0);

  if (loading) return <div className="p-8 text-navy/50">Loading dashboard…</div>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-navy">Operations Dashboard</h1>
      <p className="text-navy/50 text-sm mt-1">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>

      {/* Stat cards */}
      <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={<LogIn size={20} />} label="Today's Check-ins" value={todaysCheckIns.length} tone="green" />
        <Stat icon={<LogOut size={20} />} label="Today's Check-outs" value={todaysCheckOuts.length} tone="amber" />
        <Stat icon={<BedDouble size={20} />} label="In-house Guests" value={inHouse.length} tone="navy" />
        <Stat icon={<TrendingUp size={20} />} label="Revenue Today" value={`₹${revenueToday.toLocaleString('en-IN')}`} tone="gold" />
      </div>

      {/* Occupancy bar */}
      <div className="mt-6 bg-white rounded-2xl border border-sand/60 p-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-navy">Current Occupancy</h3>
          <span className="text-sm text-navy/60">{occupiedCount} / {totalRooms} rooms · {occupancyRate}%</span>
        </div>
        <div className="h-3 rounded-full bg-sand/70 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-navy to-gold transition-all" style={{ width: `${occupancyRate}%` }} />
        </div>
      </div>

      {/* Lists */}
      <div className="mt-6 grid lg:grid-cols-2 gap-5">
        <Panel title="Arrivals Today" icon={<LogIn size={16} className="text-green-600" />} empty="No arrivals scheduled.">
          {todaysCheckIns.map(b => (
            <Row key={b.id} name={b.guest_name} room={b.room_type} phone={b.guest_phone} status={b.status} />
          ))}
        </Panel>
        <Panel title="Departures Today" icon={<LogOut size={16} className="text-amber-600" />} empty="No departures scheduled.">
          {todaysCheckOuts.map(b => (
            <Row key={b.id} name={b.guest_name} room={b.room_type} phone={b.guest_phone} status={b.status} />
          ))}
        </Panel>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, tone }) {
  const tones = {
    green: 'bg-green-50 text-green-700', amber: 'bg-amber-50 text-amber-700',
    navy: 'bg-navy/10 text-navy', gold: 'bg-gold/15 text-gold',
  };
  return (
    <div className="bg-white rounded-2xl border border-sand/60 p-5">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${tones[tone]}`}>{icon}</div>
      <div className="text-2xl font-bold text-navy">{value}</div>
      <div className="text-xs text-navy/50 mt-0.5">{label}</div>
    </div>
  );
}

function Panel({ title, icon, empty, children }) {
  const items = React.Children.toArray(children);
  return (
    <div className="bg-white rounded-2xl border border-sand/60 p-5">
      <h3 className="font-semibold text-navy flex items-center gap-2 mb-3">{icon} {title}</h3>
      {items.length ? <div className="space-y-2">{children}</div> : <p className="text-sm text-navy/40 py-4 text-center">{empty}</p>}
    </div>
  );
}

function Row({ name, room, phone, status }) {
  const badge = { Pending: 'bg-amber-100 text-amber-700', Confirmed: 'bg-blue-100 text-blue-700', 'Checked-In': 'bg-green-100 text-green-700', 'Checked-Out': 'bg-sand text-navy/60', Cancelled: 'bg-red-100 text-red-700' };
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-sand/50 last:border-0">
      <div>
        <div className="text-sm font-medium text-navy">{name}</div>
        <div className="text-xs text-navy/50">{room} · {phone}</div>
      </div>
      <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${badge[status] || 'bg-sand text-navy/60'}`}>{status}</span>
    </div>
  );
}