import React, { useState } from 'react';
import { Train, Bus, ShoppingBag, Church, Landmark, Send } from 'lucide-react';
import { useLang } from '@/lib/LanguageContext';

const attractions = [
  { cat: 'transit', name: 'Erode Railway Junction', dist: '1.2 km', icon: Train },
  { cat: 'transit', name: 'Central Bus Stand', dist: '0.8 km', icon: Bus },
  { cat: 'textile', name: 'Texvalley', dist: '3.5 km', icon: ShoppingBag },
  { cat: 'textile', name: 'Gani Market', dist: '4.1 km', icon: ShoppingBag },
  { cat: 'pilgrimage', name: 'Thindal Murugan Temple', dist: '6.2 km', icon: Church },
  { cat: 'pilgrimage', name: 'Bhavani Kooduthurai (Sangameshwarar)', dist: '12 km', icon: Church },
  { cat: 'heritage', name: 'Periyar Memorial House', dist: '5.5 km', icon: Landmark },
  { cat: 'heritage', name: 'Government Museum', dist: '2.3 km', icon: Landmark },
];

export default function DestinationGuide() {
  const { t } = useLang();
  const [taxi, setTaxi] = useState({ name: '', phone: '', msg: '' });
  const [sent, setSent] = useState(false);

  const handleTaxi = (e) => {
    e.preventDefault();
    setSent(true);
    setTaxi({ name: '', phone: '', msg: '' });
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <section id="guide" className="py-20 lg:py-28 bg-navy relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, #C5A059 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
      <div className="relative max-w-7xl mx-auto px-5 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-gold text-sm font-semibold tracking-widest uppercase">{t.guide.title}</span>
          <h2 className="mt-2 font-display text-3xl lg:text-4xl font-bold text-white">{t.guide.title}</h2>
          <p className="mt-3 text-white/60">{t.guide.subtitle}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {attractions.map((a, i) => {
            const Icon = a.icon;
            return (
              <div key={i} className="group bg-white/5 border border-white/10 rounded-xl p-5 hover:border-gold/40 hover:bg-white/[0.07] transition-all duration-300">
                <div className="w-10 h-10 rounded-lg bg-gold/15 flex items-center justify-center mb-3">
                  <Icon size={18} className="text-gold" />
                </div>
                <div className="text-[11px] uppercase tracking-wider text-gold/80 font-semibold">{t.guide[a.cat]}</div>
                <div className="mt-1 text-white font-medium text-sm leading-snug">{a.name}</div>
                <div className="mt-2 text-white/50 text-xs">{a.dist} {t.guide.away}</div>
              </div>
            );
          })}
        </div>

        {/* Taxi request */}
        <div className="mt-12 max-w-3xl mx-auto bg-white/5 border border-white/10 rounded-2xl p-6 lg:p-8">
          <h3 className="font-display text-xl font-bold text-white">{t.guide.taxiTitle}</h3>
          <p className="mt-1 text-white/60 text-sm">{t.guide.taxiSubtitle}</p>
          <form onSubmit={handleTaxi} className="mt-5 grid sm:grid-cols-2 gap-3">
            <input required value={taxi.name} onChange={e => setTaxi({ ...taxi, name: e.target.value })} placeholder={t.guide.taxiName} className="px-4 py-2.5 rounded-lg bg-white/10 border border-white/15 text-white placeholder-white/40 text-sm outline-none focus:border-gold" />
            <input required value={taxi.phone} onChange={e => setTaxi({ ...taxi, phone: e.target.value })} placeholder={t.guide.taxiPhone} className="px-4 py-2.5 rounded-lg bg-white/10 border border-white/15 text-white placeholder-white/40 text-sm outline-none focus:border-gold" />
            <input value={taxi.msg} onChange={e => setTaxi({ ...taxi, msg: e.target.value })} placeholder={t.guide.taxiMsg} className="sm:col-span-2 px-4 py-2.5 rounded-lg bg-white/10 border border-white/15 text-white placeholder-white/40 text-sm outline-none focus:border-gold" />
            <button type="submit" className="sm:col-span-2 flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-gold text-navy font-semibold text-sm hover:bg-gold/90 transition-colors">
              <Send size={16} /> {t.guide.taxiSend}
            </button>
          </form>
          {sent && <div className="mt-3 text-gold text-sm text-center">✓ Request received. We'll call you shortly.</div>}
        </div>
      </div>
    </section>
  );
}