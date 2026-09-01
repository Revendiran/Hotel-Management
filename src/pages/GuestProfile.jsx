import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Download, User, Phone, Mail, Save, Loader2, Check, CalendarClock, ArrowLeft } from 'lucide-react';
import jsPDF from 'jspdf';

export default function GuestProfile() {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contact, setContact] = useState({ full_name: '', phone: '', email: '' });
  const [savingContact, setSavingContact] = useState(false);
  const [contactSaved, setContactSaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setUser(me);
        setContact({ full_name: me.full_name || '', phone: me.phone || '', email: me.email || '' });
        const all = await base44.entities.Booking.list('-created_date', 200);
        setBookings(all.filter(b => b.guest_email === me.email || b.created_by_id === me.id));
      } catch (e) {
        // not logged in — handled by route guard
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const upcoming = bookings.filter(b => b.check_out >= today && b.status !== 'Cancelled' && b.status !== 'Checked-Out');
  const past = bookings.filter(b => b.check_out < today || b.status === 'Checked-Out' || b.status === 'Cancelled');

  const saveContact = async () => {
    setSavingContact(true);
    try {
      const updated = await base44.auth.updateMe({ full_name: contact.full_name });
      setUser(updated);
      setContactSaved(true);
      setTimeout(() => setContactSaved(false), 2500);
    } catch (e) {
      alert('Could not update contact details.');
    } finally {
      setSavingContact(false);
    }
  };

  const downloadInvoice = (b) => {
    const doc = new jsPDF();
    const gst = Math.round((b.total_amount || 0) * 0.12 / 1.12);
    const base = (b.total_amount || 0) - gst;
    doc.setFillColor(26, 34, 56); doc.rect(0, 0, 210, 28, 'F');
    doc.setTextColor(197, 160, 89); doc.setFontSize(20); doc.setFont('helvetica', 'bold');
    doc.text('Sangamam Residency', 14, 18);
    doc.setTextColor(255, 255, 255); doc.setFontSize(10); doc.setFont('helvetica', 'normal');
    doc.text('Erode, Tamil Nadu 638001  ·  GSTIN: 33ABCDE1234F1Z5', 14, 24);

    doc.setTextColor(26, 34, 56); doc.setFontSize(13); doc.setFont('helvetica', 'bold');
    doc.text('Tax Invoice', 14, 42);

    doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
    doc.text(`Invoice #: INV-${(b.id || '').slice(0, 8).toUpperCase()}`, 14, 52);
    doc.text(`Date: ${new Date().toLocaleDateString('en-IN')}`, 14, 58);
    doc.text(`Guest: ${b.guest_name}`, 14, 68);
    doc.text(`Mobile: ${b.guest_phone}`, 14, 74);
    if (b.guest_email) doc.text(`Email: ${b.guest_email}`, 14, 80);
    if (b.company_name) doc.text(`Company: ${b.company_name}`, 14, 86);
    if (b.gstin) doc.text(`GSTIN: ${b.gstin}`, 14, 92);

    doc.text(`Room: ${b.room_type}`, 120, 68);
    doc.text(`Mode: ${b.booking_mode}`, 120, 74);
    doc.text(`Check-in: ${b.check_in}`, 120, 80);
    doc.text(`Check-out: ${b.check_out}`, 120, 86);

    // Table
    let y = 105;
    doc.setFillColor(245, 240, 230); doc.rect(14, y, 182, 10, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
    doc.text('Description', 16, y + 7); doc.text('Amount (Rs.)', 160, y + 7);
    y += 16;
    doc.setFont('helvetica', 'normal');
    doc.text(`Room charges — ${b.room_type} (${b.booking_mode})`, 16, y);
    doc.text(base.toLocaleString('en-IN'), 160, y); y += 8;
    if (b.extra_bed) { doc.text('Extra bed', 16, y); doc.text('500', 160, y); y += 8; }
    doc.text('GST @ 12%', 16, y); doc.text(gst.toLocaleString('en-IN'), 160, y); y += 6;
    doc.line(14, y, 196, y); y += 8;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
    doc.text('Total', 16, y); doc.text(`Rs. ${(b.total_amount || 0).toLocaleString('en-IN')}`, 150, y);

    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(120, 120, 120);
    doc.text('Payment: ' + b.payment_choice, 14, y + 14);
    doc.text('Thank you for staying with us.', 14, y + 20);

    doc.save(`Invoice-${(b.id || '').slice(0, 8)}.pdf`);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-navy/50">Loading your profile…</div>;

  return (
    <div className="min-h-screen bg-sand/30">
      <div className="max-w-4xl mx-auto px-5 lg:px-8 py-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-navy/60 hover:text-navy mb-5"><ArrowLeft size={16} /> Back to site</Link>

        <div className="bg-white rounded-2xl border border-sand/60 p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-navy flex items-center justify-center text-gold text-xl font-bold">
              {(contact.full_name || user?.email || 'G')[0].toUpperCase()}
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-navy">{contact.full_name || 'Guest'}</h1>
              <p className="text-sm text-navy/50">{user?.email}</p>
            </div>
          </div>

          {/* Contact details */}
          <div className="mt-6">
            <h3 className="font-semibold text-navy text-sm mb-3">Contact Details</h3>
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs text-navy/50 flex items-center gap-1"><User size={12} /> Full Name</label>
                <input value={contact.full_name} onChange={e => setContact({ ...contact, full_name: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-sand text-sm text-navy outline-none focus:border-gold" />
              </div>
              <div>
                <label className="text-xs text-navy/50 flex items-center gap-1"><Phone size={12} /> Phone</label>
                <input value={contact.phone} disabled placeholder="Set during booking"
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-sand text-sm text-navy/50 bg-sand/30" />
              </div>
              <div>
                <label className="text-xs text-navy/50 flex items-center gap-1"><Mail size={12} /> Email</label>
                <input value={contact.email} disabled
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-sand text-sm text-navy/50 bg-sand/30" />
              </div>
            </div>
            <button onClick={saveContact} disabled={savingContact}
              className="mt-3 flex items-center gap-2 px-4 py-2 rounded-lg bg-navy text-white text-sm font-semibold disabled:opacity-50 hover:bg-navy/90 transition-colors">
              {savingContact ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Update Name
            </button>
            {contactSaved && <span className="ml-3 inline-flex items-center gap-1 text-green-600 text-sm"><Check size={15} /> Updated</span>}
          </div>
        </div>

        {/* Upcoming */}
        <Section title="Upcoming Bookings" icon={<CalendarClock size={16} className="text-gold" />} bookings={upcoming} onInvoice={downloadInvoice} empty="No upcoming bookings." />

        {/* Past */}
        <Section title="Past Bookings" icon={<CalendarClock size={16} className="text-navy/50" />} bookings={past} onInvoice={downloadInvoice} empty="No past bookings yet." />
      </div>
    </div>
  );
}

function Section({ title, icon, bookings, onInvoice, empty }) {
  const badge = (s) => ({
    Pending: 'bg-amber-100 text-amber-700', Confirmed: 'bg-blue-100 text-blue-700',
    'Checked-In': 'bg-green-100 text-green-700', 'Checked-Out': 'bg-sand text-navy/60',
    Cancelled: 'bg-red-100 text-red-700',
  }[s] || 'bg-sand text-navy/60');
  return (
    <div className="mt-6 bg-white rounded-2xl border border-sand/60 p-6">
      <h3 className="font-semibold text-navy flex items-center gap-2 mb-4">{icon} {title}</h3>
      {bookings.length === 0 ? (
        <p className="text-sm text-navy/40 py-4 text-center">{empty}</p>
      ) : (
        <div className="space-y-3">
          {bookings.map(b => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3 border-b border-sand/50 last:border-0">
              <div>
                <div className="text-sm font-medium text-navy">{b.room_type} · {b.booking_mode}</div>
                <div className="text-xs text-navy/50">{b.check_in} → {b.check_out}</div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-navy">₹{(b.total_amount || 0).toLocaleString('en-IN')}</span>
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${badge(b.status)}`}>{b.status}</span>
                <button onClick={() => onInvoice(b)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sand text-navy text-xs font-medium hover:bg-sand/40 transition-colors">
                  <Download size={14} /> Invoice
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}