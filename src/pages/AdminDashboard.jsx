import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '@/api/supabaseClient';
import { LogIn, LogOut, BedDouble, TrendingUp, Calendar, AlertCircle, CheckCircle2, Clock, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';

const DAYS_TO_SHOW = 7;

export default function AdminDashboard() {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('bookings').select('*').order('check_in', { ascending: true }),
      supabase.from('rooms').select('*').order('name', { ascending: true }),
      supabase.from('maintenance_logs').select('*').eq('status', 'In Progress'),
    ])
      .then(([bRes, rRes, mRes]) => {
        setBookings(bRes.data || []);
        setRooms(rRes.data || []);
        setMaintenance(mRes.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const todayStr = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }, []);

  const datesList = useMemo(() => {
    const arr = [];
    const now = new Date();
    for (let i = 0; i < DAYS_TO_SHOW; i++) {
      const dt = new Date(now);
      dt.setDate(now.getDate() + i);
      const iso = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      arr.push({
        iso,
        label: dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
        isToday: i === 0,
      });
    }
    return arr;
  }, []);

  const todaysCheckIns = bookings.filter(b => b.check_in === todayStr && b.status !== 'Cancelled');
  const todaysCheckOuts = bookings.filter(b => b.check_out === todayStr && b.status !== 'Cancelled');
  const inHouse = bookings.filter(b => b.status === 'Checked-In');
  const totalRooms = rooms.length || 1;
  const occupancyRate = Math.min(100, Math.round((inHouse.length / totalRooms) * 100));

  const revenueToday = bookings
    .filter(b => b.check_in === todayStr && b.status !== 'Cancelled')
    .reduce((s, b) => s + (Number(b.total_amount) || 0), 0);

  const getCellStatus = (room, dateStr) => {
    const isMaintenance = maintenance.some(m => m.room_id === room.id || m.room_name === room.name);
    if (isMaintenance || !room.available) {
      return { status: 'Maintenance', color: 'bg-gray-100 text-gray-600 border-gray-300', label: 'Maint' };
    }

    const booking = bookings.find(b => {
      if (b.status === 'Cancelled') return false;
      const matchesRoom = b.room_id === room.id || b.room_type === room.name;
      return matchesRoom && dateStr >= b.check_in && dateStr < b.check_out;
    });

    if (booking) {
      if (booking.status === 'Checked-In') {
        return { status: 'Occupied', color: 'bg-navy text-white font-semibold', label: booking.guest_name.split(' ')[0], id: booking.id };
      }
      return { status: 'Booked', color: 'bg-gold/20 text-navy font-medium border border-gold/40', label: 'Reserved', id: booking.id };
    }

    return { status: 'Available', color: 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200', label: 'Free' };
  };

  if (loading) return <div className="p-10 text-navy/50 font-medium">Loading live dashboard…</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl lg:text-3xl font-bold text-navy">Operations & Live Occupancy</h1>
        <p className="text-navy/50 text-sm mt-1">Live room matrix, daily front-desk movements, and reservation controls.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<LogIn size={20} />} label="Arrivals Today" value={todaysCheckIns.length} tone="green" />
        <StatCard icon={<LogOut size={20} />} label="Departures Today" value={todaysCheckOuts.length} tone="amber" />
        <StatCard icon={<BedDouble size={20} />} label="In-House Rooms" value={`${inHouse.length} / ${rooms.length}`} tone="navy" />
        <StatCard icon={<TrendingUp size={20} />} label="Today's Revenue" value={`₹${revenueToday.toLocaleString('en-IN')}`} tone="gold" />
      </div>

      {/* Live 7-Day Occupancy Matrix */}
      <div className="bg-white rounded-3xl border border-sand/70 p-6 shadow-sm overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-lg font-bold text-navy flex items-center gap-2">
              <Calendar size={18} className="text-gold" /> 7-Day Live Occupancy Matrix
            </h2>
            <p className="text-xs text-navy/50 mt-0.5">Real-time room occupancy and cleaning/maintenance schedule</p>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-md bg-green-100 border border-green-300 inline-block" /> Available</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-md bg-navy inline-block" /> Occupied</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-md bg-gold/30 border border-gold/50 inline-block" /> Reserved</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-md bg-gray-200 inline-block" /> Maintenance</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-sand">
                <th className="text-left py-3 px-4 font-semibold text-navy w-48 bg-sand/20 rounded-l-xl">Room / Category</th>
                {datesList.map(d => (
                  <th key={d.iso} className={`text-center py-3 px-2 font-semibold min-w-[105px] ${d.isToday ? 'bg-gold/15 text-navy font-bold rounded-t-lg' : 'text-navy/60'}`}>
                    {d.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-sand/50">
              {rooms.map(r => (
                <tr key={r.id} className="hover:bg-sand/10 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-medium text-navy text-sm">{r.name}</div>
                    <div className="text-[11px] text-navy/50">{r.type} · ₹{r.base_tariff}</div>
                  </td>
                  {datesList.map(d => {
                    const cell = getCellStatus(r, d.iso);
                    return (
                      <td key={d.iso} className={`p-1.5 text-center ${d.isToday ? 'bg-gold/5' : ''}`}>
                        {cell.id ? (
                          <Link
                            to={`/admin-booking-details?id=${cell.id}`}
                            className={`block py-2 px-1.5 rounded-lg text-[11px] truncate shadow-2xs hover:opacity-90 transition-opacity ${cell.color}`}
                            title={`${cell.status} - Click to view booking`}
                          >
                            {cell.label}
                          </Link>
                        ) : (
                          <div className={`py-2 px-1.5 rounded-lg text-[11px] truncate ${cell.color}`}>
                            {cell.label}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Daily Movements */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Panel title="Expected Arrivals Today" count={todaysCheckIns.length} icon={<LogIn size={18} className="text-green-600" />}>
          {todaysCheckIns.length === 0 ? (
            <p className="text-xs text-navy/40 py-6 text-center">No arrivals scheduled for today.</p>
          ) : (
            todaysCheckIns.map(b => (
              <MovementRow key={b.id} booking={b} type="arrival" />
            ))
          )}
        </Panel>

        <Panel title="Expected Departures Today" count={todaysCheckOuts.length} icon={<LogOut size={18} className="text-amber-600" />}>
          {todaysCheckOuts.length === 0 ? (
            <p className="text-xs text-navy/40 py-6 text-center">No departures scheduled for today.</p>
          ) : (
            todaysCheckOuts.map(b => (
              <MovementRow key={b.id} booking={b} type="departure" />
            ))
          )}
        </Panel>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, tone }) {
  const tones = {
    green: 'bg-green-50 text-green-700',
    amber: 'bg-amber-50 text-amber-700',
    navy: 'bg-navy/10 text-navy',
    gold: 'bg-gold/20 text-gold-700',
  };
  return (
    <div className="bg-white rounded-2xl border border-sand/70 p-5 shadow-2xs">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${tones[tone]}`}>{icon}</div>
      <div className="text-2xl font-bold text-navy">{value}</div>
      <div className="text-xs text-navy/50 mt-1 font-medium">{label}</div>
    </div>
  );
}

function Panel({ title, count, icon, children }) {
  return (
    <div className="bg-white rounded-3xl border border-sand/70 p-6 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-sand/60 mb-4">
        <h3 className="font-semibold text-navy text-sm flex items-center gap-2">{icon} {title}</h3>
        <span className="px-2 py-0.5 rounded-full bg-sand text-navy text-xs font-bold">{count}</span>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function MovementRow({ booking, type }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-sand/20 hover:bg-sand/40 transition-colors">
      <div>
        <Link to={`/admin-booking-details?id=${booking.id}`} className="text-sm font-semibold text-navy hover:text-gold transition-colors">
          {booking.guest_name}
        </Link>
        <div className="text-xs text-navy/50 mt-0.5">{booking.room_type} · {booking.guest_phone}</div>
      </div>
      <div className="text-right">
        <span className="text-xs font-mono font-bold text-navy block">₹{(Number(booking.total_amount) || 0).toLocaleString('en-IN')}</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-navy/10 text-navy font-medium mt-1 inline-block">{booking.status}</span>
      </div>
    </div>
  );
}