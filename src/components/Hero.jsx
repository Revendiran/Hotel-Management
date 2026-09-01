import React, { useState } from 'react';
import { Calendar, Users, BedDouble, Clock, Search, MessageCircle } from 'lucide-react';
import { useLang } from '@/lib/LanguageContext';

const WHATSAPP_NUMBER = '919000000000';

export default function Hero({ onSearch }) {
  const { t } = useLang();
  const [form, setForm] = useState({
    checkIn: '',
    checkOut: '',
    roomType: 'Deluxe',
    guests: 2,
    mode: 'Nightly',
  });

  const today = new Date().toISOString().split('T')[0];

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSearch = () => onSearch(form);

  const whatsappMsg = encodeURIComponent(
    `Hello Sangamam Residency, I'd like to book a room.\nCheck-in: ${form.checkIn || 'TBD'}\nCheck-out: ${form.checkOut || 'TBD'}\nRoom: ${form.roomType}\nGuests: ${form.guests}\nMode: ${form.mode}`
  );

  return (
    <section id="top" className="relative min-h-[100svh] flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src="https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=2000&q=80"
          alt="Hotel exterior"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/80 via-navy/60 to-navy/90" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-5 lg:px-8 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/15 border border-gold/30 backdrop-blur-sm mb-6 animate-[fadeUp_0.8s_ease-out]">
          <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
          <span className="text-gold text-sm font-medium tracking-wide">{t.hero.tagline}</span>
        </div>

        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-white font-bold leading-[1.1] max-w-4xl mx-auto animate-[fadeUp_0.9s_ease-out]">
          {t.hero.title}
        </h1>
        <p className="mt-5 text-white/75 text-lg max-w-2xl mx-auto leading-relaxed animate-[fadeUp_1s_ease-out]">
          {t.hero.subtitle}
        </p>

        {/* Booking Engine */}
        <div className="mt-10 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl shadow-navy/30 p-5 lg:p-6 max-w-5xl mx-auto text-left animate-[fadeUp_1.1s_ease-out]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <Field icon={<Calendar size={16} />} label={t.hero.checkIn}>
              <input type="date" min={today} value={form.checkIn} onChange={e => update('checkIn', e.target.value)} className="input-base" />
            </Field>
            <Field icon={<Calendar size={16} />} label={t.hero.checkOut}>
              <input type="date" min={form.checkIn || today} value={form.checkOut} onChange={e => update('checkOut', e.target.value)} className="input-base" />
            </Field>
            <Field icon={<BedDouble size={16} />} label={t.hero.roomType}>
              <select value={form.roomType} onChange={e => update('roomType', e.target.value)} className="input-base">
                <option>Deluxe</option>
                <option>Suite</option>
                <option>Standard Executive</option>
              </select>
            </Field>
            <Field icon={<Users size={16} />} label={t.hero.guests}>
              <select value={form.guests} onChange={e => update('guests', Number(e.target.value))} className="input-base">
                {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </Field>
            <Field icon={<Clock size={16} />} label={t.hero.mode}>
              <select value={form.mode} onChange={e => update('mode', e.target.value)} className="input-base">
                <option value="Nightly">{t.hero.nightly}</option>
                <option value="6-Hour Day-Use">{t.hero.day6}</option>
                <option value="12-Hour Day-Use">{t.hero.day12}</option>
              </select>
            </Field>
          </div>

          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <button onClick={handleSearch} className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-navy text-white font-semibold hover:bg-navy/90 transition-colors">
              <Search size={18} /> {t.hero.search}
            </button>
            <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMsg}`} target="_blank" rel="noreferrer"
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#25D366] text-white font-semibold hover:bg-[#1fb855] transition-colors">
              <MessageCircle size={18} /> {t.hero.bookWhatsapp}
            </a>
          </div>
        </div>
      </div>

      <style>{`
        .input-base { width:100%; padding:0.5rem 0.75rem; background:#fff; border:1px solid hsl(0 0% 90%); border-radius:0.6rem; font-size:0.9rem; color:#1A2238; outline:none; }
        .input-base:focus { border-color:#C5A059; box-shadow:0 0 0 3px rgba(197,160,89,0.15); }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
      `}</style>
    </section>
  );
}

function Field({ icon, label, children }) {
  return (
    <label className="block">
      <span className="flex items-center gap-1.5 text-xs font-medium text-navy/60 mb-1.5">{icon} {label}</span>
      {children}
    </label>
  );
}