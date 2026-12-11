import React, { useState, useEffect } from 'react';
import { supabase } from '@/api/supabaseClient';
import { Search, Download, Printer, FileText, CheckCircle2 } from 'lucide-react';
import jsPDF from 'jspdf';

export default function AdminInvoices() {
  const [bookings, setBookings] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => setBookings(data || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = query.trim()
    ? bookings.filter(b => b.guest_name?.toLowerCase().includes(query.toLowerCase()) || b.id?.includes(query) || b.guest_phone?.includes(query))
    : bookings;

  const generatePDF = (b) => {
    const doc = new jsPDF();
    const gst = Math.round((Number(b.total_amount) || 0) * 0.12 / 1.12);
    const base = (Number(b.total_amount) || 0) - gst;

    doc.setFillColor(26, 34, 56);
    doc.rect(0, 0, 210, 32, 'F');
    doc.setTextColor(197, 160, 89);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('Sangamam Residency', 14, 18);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Perundurai Road, Near Collectorate, Erode, Tamil Nadu 638001', 14, 25);
    doc.text('GSTIN: 33ABCDE1234F1Z5  |  Phone: +91 424 222 0000', 14, 29);

    doc.setTextColor(26, 34, 56);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('TAX INVOICE', 14, 46);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(`Invoice Ref: INV-${b.id.slice(0, 8).toUpperCase()}`, 14, 55);
    doc.text(`Invoice Date: ${new Date().toLocaleDateString('en-IN')}`, 14, 61);
    doc.text(`Payment Mode: ${b.payment_choice}`, 14, 67);

    doc.setFont('helvetica', 'bold');
    doc.text('Billed To:', 120, 55);
    doc.setFont('helvetica', 'normal');
    doc.text(`Guest: ${b.guest_name}`, 120, 61);
    doc.text(`Phone: ${b.guest_phone}`, 120, 67);
    if (b.company_name) doc.text(`Company: ${b.company_name}`, 120, 73);
    if (b.gstin) doc.text(`GSTIN: ${b.gstin}`, 120, 79);

    let y = 90;
    doc.setFillColor(245, 240, 230);
    doc.rect(14, y, 182, 9, 'F');
    doc.setFont('helvetica', 'bold');
    doc.text('Particulars', 18, y + 6);
    doc.text('Stay Duration', 100, y + 6);
    doc.text('Amount (INR)', 160, y + 6);

    y += 16;
    doc.setFont('helvetica', 'normal');
    doc.text(`${b.room_type} (${b.booking_mode})`, 18, y);
    doc.text(`${b.check_in} to ${b.check_out}`, 100, y);
    doc.text(`Rs. ${base.toLocaleString('en-IN')}`, 160, y);

    if (b.extra_bed) {
      y += 8;
      doc.text('Extra Bed Arrangement', 18, y);
      doc.text('Inclusive', 100, y);
      doc.text('Rs. 500', 160, y);
    }

    y += 8;
    doc.text('GST Output Tax @ 12%', 18, y);
    doc.text('SGST 6% + CGST 6%', 100, y);
    doc.text(`Rs. ${gst.toLocaleString('en-IN')}`, 160, y);

    y += 8;
    doc.line(14, y, 196, y);
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Total Invoice Value', 18, y);
    doc.text(`Rs. ${(Number(b.total_amount) || 0).toLocaleString('en-IN')}`, 155, y);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(120, 120, 120);
    doc.text('This is a computer-generated invoice and requires no physical signature.', 14, y + 20);

    doc.save(`Sangamam-Invoice-${b.id.slice(0, 8)}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Tax Invoice Manager</h1>
          <p className="text-navy/50 text-sm mt-1">Download and print GST-compliant tax invoices for corporate and guest stays.</p>
        </div>

        <div className="relative max-w-sm w-full">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-navy/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, phone, or invoice ref..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-sand bg-white text-sm outline-none focus:border-gold"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-sand/70 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-10 text-center text-navy/40">Loading invoice records…</div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-navy/40 text-sm">No reservations found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-sand/30 text-navy/60 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-5 py-3.5 font-semibold">Ref ID</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Guest</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Room & Mode</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Total Amount</th>
                  <th className="text-left px-5 py-3.5 font-semibold">Status</th>
                  <th className="text-right px-5 py-3.5 font-semibold">Invoice Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/50">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-sand/15 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-navy">INV-{b.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-5 py-3">
                      <div className="font-semibold text-navy">{b.guest_name}</div>
                      <div className="text-xs text-navy/50">{b.company_name ? `🏢 ${b.company_name}` : b.guest_phone}</div>
                    </td>
                    <td className="px-5 py-3 text-navy/70">
                      <div>{b.room_type}</div>
                      <div className="text-xs text-navy/50">{b.check_in} → {b.check_out}</div>
                    </td>
                    <td className="px-5 py-3 font-semibold text-navy">₹{(Number(b.total_amount) || 0).toLocaleString('en-IN')}</td>
                    <td className="px-5 py-3">
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-green-50 text-green-700 font-medium">{b.status}</span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => generatePDF(b)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-sand bg-white text-navy text-xs font-semibold hover:bg-gold hover:text-white transition-all shadow-2xs"
                      >
                        <Download size={13} /> GST Invoice
                      </button>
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