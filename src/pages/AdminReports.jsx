import React, { useEffect, useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, BedDouble, Clock, Loader2 } from 'lucide-react';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function AdminReports() {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([base44.entities.Booking.list('-created_date', 500), base44.entities.Room.list()])
      .then(([b, r]) => { setBookings(b); setRooms(r); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const data = useMemo(() => {
    const valid = bookings.filter(b => b.status !== 'Cancelled');
    const now = new Date();
    const year = now.getFullYear();

    // Monthly revenue + occupancy (last 6 months including current)
    const monthly = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(year, now.getMonth() - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      const monthBookings = valid.filter(b => {
        const ci = new Date(b.check_in);
        return ci.getMonth() === m && ci.getFullYear() === y;
      });
      const revenue = monthBookings.reduce((s, b) => s + (b.total_amount || 0), 0);
      const occupiedNights = monthBookings.reduce((s, b) => {
        const nights = b.booking_mode === 'Nightly'
          ? Math.max(1, Math.round((new Date(b.check_out) - new Date(b.check_in)) / 86400000))
          : 0.5;
        return s + nights;
      }, 0);
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      const occupancy = rooms.length ? Math.min(100, Math.round((occupiedNights / (rooms.length * daysInMonth)) * 100)) : 0;
      monthly.push({ month: MONTHS[m], revenue, occupancy });
    }

    // Peak booking times by day of week (count of check-ins)
    const byDay = DAYS.map((label, idx) => ({
      day: label,
      bookings: valid.filter(b => new Date(b.check_in).getDay() === idx).length,
    }));

    // Peak by hour of day (based on created_date)
    const byHour = [8, 12, 16, 20].map(h => ({
      hour: `${h}:00`,
      bookings: valid.filter(b => {
        const dt = new Date(b.created_date);
        return dt.getHours() >= h && dt.getHours() < h + 4;
      }).length,
    }));

    const totalRevenue = valid.reduce((s, b) => s + (b.total_amount || 0), 0);
    const avgOccupancy = monthly.length ? Math.round(monthly.reduce((s, m) => s + m.occupancy, 0) / monthly.length) : 0;
    const peakDay = byDay.reduce((max, d) => d.bookings > max.bookings ? d : max, byDay[0]);

    return { monthly, byDay, byHour, totalRevenue, avgOccupancy, peakDay };
  }, [bookings, rooms]);

  if (loading) return <div className="p-8 text-navy/50 flex items-center gap-2"><Loader2 className="animate-spin" size={16} /> Loading reports…</div>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-navy">Expense Analytics</h1>
      <p className="text-navy/50 text-sm mt-1">Revenue, occupancy, and demand trends across recent bookings.</p>

      {/* KPI cards */}
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Kpi icon={<TrendingUp size={20} />} label="Total Revenue" value={`₹${data.totalRevenue.toLocaleString('en-IN')}`} tone="gold" />
        <Kpi icon={<BedDouble size={20} />} label="Avg Occupancy" value={`${data.avgOccupancy}%`} tone="navy" />
        <Kpi icon={<Clock size={20} />} label="Peak Check-in Day" value={data.peakDay.day} tone="green" />
      </div>

      {/* Monthly revenue */}
      <div className="mt-6 bg-white rounded-2xl border border-sand/60 p-5">
        <h3 className="font-semibold text-navy mb-4">Monthly Revenue</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data.monthly}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F5F0E6" />
            <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#1A223899' }} />
            <YAxis tick={{ fontSize: 12, fill: '#1A223899' }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={v => `₹${v.toLocaleString('en-IN')}`} contentStyle={{ borderRadius: 12, border: '1px solid #F5F0E6', fontSize: 12 }} />
            <Bar dataKey="revenue" fill="#C5A059" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-5 grid lg:grid-cols-2 gap-5">
        {/* Occupancy trend */}
        <div className="bg-white rounded-2xl border border-sand/60 p-5">
          <h3 className="font-semibold text-navy mb-4">Occupancy Rate (%)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F0E6" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#1A223899' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#1A223899' }} tickFormatter={v => `${v}%`} />
              <Tooltip formatter={v => `${v}%`} contentStyle={{ borderRadius: 12, border: '1px solid #F5F0E6', fontSize: 12 }} />
              <Line type="monotone" dataKey="occupancy" stroke="#1A2238" strokeWidth={2.5} dot={{ fill: '#C5A059', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Peak booking times by day */}
        <div className="bg-white rounded-2xl border border-sand/60 p-5">
          <h3 className="font-semibold text-navy mb-4">Peak Check-in Days</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.byDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F5F0E6" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#1A223899' }} />
              <YAxis tick={{ fontSize: 12, fill: '#1A223899' }} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #F5F0E6', fontSize: 12 }} />
              <Bar dataKey="bookings" fill="#1A2238" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Peak by hour */}
      <div className="mt-5 bg-white rounded-2xl border border-sand/60 p-5">
        <h3 className="font-semibold text-navy mb-4">Booking Activity by Time of Day</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data.byHour}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F5F0E6" />
            <XAxis dataKey="hour" tick={{ fontSize: 12, fill: '#1A223899' }} />
            <YAxis tick={{ fontSize: 12, fill: '#1A223899' }} allowDecimals={false} />
            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #F5F0E6', fontSize: 12 }} />
            <Bar dataKey="bookings" fill="#C5A059" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function Kpi({ icon, label, value, tone }) {
  const tones = { green: 'bg-green-50 text-green-700', navy: 'bg-navy/10 text-navy', gold: 'bg-gold/15 text-gold' };
  return (
    <div className="bg-white rounded-2xl border border-sand/60 p-5">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${tones[tone]}`}>{icon}</div>
      <div className="text-2xl font-bold text-navy">{value}</div>
      <div className="text-xs text-navy/50 mt-0.5">{label}</div>
    </div>
  );
}