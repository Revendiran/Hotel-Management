import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, Check } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppFab from '@/components/WhatsAppFab';
import BookingModal from '@/components/BookingModal';
import { useLang } from '@/lib/LanguageContext';

export default function Contact() {
  const { t } = useLang();
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setTimeout(() => setSent(false), 5000);
  };

  return (
    <div className="min-h-screen bg-sand/30">
      <Navbar onBookClick={() => setBookingOpen(true)} />

      {/* Hero */}
      <section className="pt-28 pb-12 bg-navy relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, #C5A059 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="relative max-w-7xl mx-auto px-5 lg:px-8 text-center">
          <span className="text-gold text-sm font-semibold tracking-widest uppercase">Get in Touch</span>
          <h1 className="mt-2 font-display text-3xl lg:text-4xl font-bold text-white">Contact Us</h1>
          <p className="mt-3 text-white/60 max-w-xl mx-auto">We're here to help with reservations, local travel, and any special requests for your stay in Erode.</p>
        </div>
      </section>

      <section className="py-14 lg:py-20 max-w-7xl mx-auto px-5 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-10">
          {/* Info */}
          <div>
            <h2 className="font-display text-2xl font-bold text-navy">Sangamam Residency</h2>
            <p className="mt-2 text-navy/60 text-sm">{t?.footer?.addr || 'Erode, Tamil Nadu'}</p>

            <div className="mt-6 space-y-4">
              <InfoRow icon={<MapPin size={18} />} label="Address" value={t?.footer?.addr || 'Erode, Tamil Nadu 638001'} />
              <InfoRow icon={<Phone size={18} />} label="Phone" value="+91 424 222 0000" href="tel:+914242220000" />
              <InfoRow icon={<Mail size={18} />} label="Email" value="stay@sangamamresidency.in" href="mailto:stay@sangamamresidency.in" />
              <InfoRow icon={<Clock size={18} />} label="Front Desk" value={t?.footer?.hours || '24/7 Available'} />
            </div>

            {/* Map */}
            <div className="mt-6 rounded-2xl overflow-hidden border border-sand/60 h-64">
              <iframe
                title="Sangamam Residency location"
                src="https://www.openstreetmap.org/export/embed.html?bbox=77.71%2C11.33%2C77.74%2C11.35&layer=mapnik&marker=11.342%2C77.725"
                className="w-full h-full grayscale-[0.2]"
                loading="lazy"
              />
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl border border-sand/60 p-6 lg:p-8">
            <h3 className="font-display text-xl font-bold text-navy">Send us a message</h3>
            <p className="mt-1 text-navy/50 text-sm">Fill in the form and our team will respond within 24 hours.</p>
            <form onSubmit={submit} className="mt-5 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Full Name" value={form.name} onChange={v => update('name', v)} required />
                <Input label="Email" type="email" value={form.email} onChange={v => update('email', v)} required />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Phone" value={form.phone} onChange={v => update('phone', v)} />
                <Input label="Subject" value={form.subject} onChange={v => update('subject', v)} required />
              </div>
              <div>
                <label className="text-xs font-medium text-navy/60">Message</label>
                <textarea required value={form.message} onChange={e => update('message', e.target.value)} rows={5}
                  className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-sand text-navy text-sm outline-none focus:border-gold resize-none" />
              </div>
              <button type="submit" className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gold text-navy font-semibold text-sm hover:bg-gold/90 transition-colors">
                <Send size={16} /> Send Message
              </button>
              {sent && (
                <div className="flex items-center gap-2 text-green-700 text-sm bg-green-50 rounded-lg px-4 py-3">
                  <Check size={16} /> Thank you! Your message has been sent. We'll be in touch shortly.
                </div>
              )}
            </form>
          </div>
        </div>
      </section>

      <Footer />
      <WhatsAppFab />

      {bookingOpen && (
        <BookingModal onClose={() => setBookingOpen(false)} />
      )}
    </div>
  );
}

function InfoRow({ icon, label, value, href }) {
  const content = (
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-lg bg-gold/15 flex items-center justify-center text-gold shrink-0">{icon}</div>
      <div>
        <div className="text-xs text-navy/50 uppercase tracking-wider">{label}</div>
        <div className="mt-0.5 text-navy font-medium">{value}</div>
      </div>
    </div>
  );
  return href ? <a href={href} className="block hover:opacity-80 transition-opacity">{content}</a> : content;
}

function Input({ label, value, onChange, type = 'text', required }) {
  return (
    <div>
      <label className="text-xs font-medium text-navy/60">{label}</label>
      <input type={type} required={required} value={value} onChange={e => onChange(e.target.value)}
        className="mt-1 w-full px-3.5 py-2.5 rounded-lg border border-sand text-navy text-sm outline-none focus:border-gold" />
    </div>
  );
}