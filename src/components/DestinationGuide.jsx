import React, { useState } from 'react';
import { supabase } from '@/api/supabaseClient';
import { useAuth } from '@/lib/AuthContext';
import { useLang } from '@/lib/LanguageContext';
import { 
  Train, 
  Bus, 
  ShoppingBag, 
  Landmark, 
  Send, 
  Check, 
  Loader2, 
  AlertCircle, 
  Car, 
  MapPin 
} from 'lucide-react';

const attractions = [
  { cat: 'transit', name: 'Erode Railway Junction', dist: '1.2 km', icon: Train },
  { cat: 'transit', name: 'Central Bus Stand', dist: '0.8 km', icon: Bus },
  { cat: 'textile', name: 'Texvalley Handloom & Garments', dist: '3.5 km', icon: ShoppingBag },
  { cat: 'textile', name: 'Gani Textile Market', dist: '4.1 km', icon: ShoppingBag },
  { cat: 'pilgrimage', name: 'Thindal Murugan Temple', dist: '6.2 km', icon: Landmark },
  { cat: 'pilgrimage', name: 'Bhavani Kooduthurai (Sangameshwarar)', dist: '12 km', icon: Landmark },
  { cat: 'heritage', name: 'Periyar Memorial House', dist: '5.5 km', icon: Landmark },
  { cat: 'heritage', name: 'Government Museum Erode', dist: '2.3 km', icon: Landmark },
];

export default function DestinationGuide({ onOpenTravelModal }) {
  const { t } = useLang();
  const { user, profile } = useAuth();
  
  const [taxi, setTaxi] = useState({
    name: profile?.full_name || user?.user_metadata?.full_name || '',
    phone: profile?.phone || '',
    msg: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleTaxi = async (e) => {
    e.preventDefault();
    setError('');

    if (!taxi.name.trim()) {
      setError('Please provide your name.');
      return;
    }
    if (!taxi.phone.trim()) {
      setError('Please provide a contact phone number.');
      return;
    }

    setSubmitting(true);

    const formattedMessage = `[Destination Guide Taxi Request] Destination / Itinerary: ${taxi.msg.trim() || 'General Local Sightseeing / Station Transfer'}`;

    try {
      const { error: insertError } = await supabase.from('inquiries').insert([
        {
          guest_name: taxi.name.trim(),
          guest_phone: taxi.phone.trim(),
          type: 'Taxi Request',
          message: formattedMessage,
          status: 'Open',
        },
      ]);

      if (insertError) throw insertError;

      setSent(true);
      setTaxi({
        name: profile?.full_name || '',
        phone: profile?.phone || '',
        msg: '',
      });
      setTimeout(() => setSent(false), 6000);
    } catch (err) {
      console.error('Failed to submit taxi request:', err);
      setError(err.message || 'Failed to submit taxi request. Please contact front desk.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="guide" className="py-20 lg:py-28 bg-navy relative overflow-hidden">
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 20% 30%, #C5A059 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />
      
      <div className="relative max-w-7xl mx-auto px-5 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-gold text-xs font-bold uppercase tracking-widest">
            {t?.guide?.tagline || 'Explore Erode'}
          </span>
          <h2 className="mt-2 font-display text-3xl lg:text-4xl font-bold text-white">
            {t?.guide?.title || 'Heritage & Nearby Attractions'}
          </h2>
          <p className="mt-3 text-white/60 text-sm leading-relaxed">
            {t?.guide?.subtitle || 'Discover prominent temples, textile hubs, and transit stations located within minutes of Sangamam Residency.'}
          </p>
        </div>

        {/* Attractions Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {attractions.map((a, i) => {
            const Icon = a.icon;
            return (
              <div
                key={i}
                onClick={() => {
                  if (onOpenTravelModal) {
                    onOpenTravelModal();
                  } else {
                    setTaxi((prev) => ({ ...prev, msg: `Taxi to ${a.name}` }));
                    document.getElementById('taxi-form')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="group bg-white/5 border border-white/10 rounded-2xl p-5 hover:border-gold/40 hover:bg-white/[0.07] transition-all duration-300 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-gold/15 flex items-center justify-center mb-3">
                    <Icon size={18} className="text-gold" />
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-gold/80 font-semibold">
                    {t?.guide?.[a.cat] || a.cat}
                  </div>
                  <div className="mt-1 text-white font-medium text-sm leading-snug">
                    {a.name}
                  </div>
                </div>
                <div className="mt-3 text-white/50 text-xs flex items-center gap-1">
                  <MapPin size={12} className="text-gold" /> {a.dist} {t?.guide?.away || 'away'}
                </div>
              </div>
            );
          })}
        </div>

        {/* Real-time Taxi Request Assistant Form */}
        <div id="taxi-form" className="mt-12 max-w-3xl mx-auto bg-white/5 border border-white/10 rounded-3xl p-6 lg:p-8 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-gold/20 flex items-center justify-center text-gold">
              <Car size={20} />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                {t?.guide?.taxiTitle || 'Local Travel & Taxi Dispatch'}
              </h3>
              <p className="text-white/60 text-xs">
                {t?.guide?.taxiSubtitle || 'Need a private cab, railway pickup, or tour vehicle? Submit your request directly to our concierge desk.'}
              </p>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {sent ? (
            <div className="mt-4 p-4 bg-emerald-950/60 border border-emerald-700/60 rounded-2xl text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2">
              <Check size={16} className="text-emerald-400 shrink-0" />
              <span>{t?.guide?.taxiSuccess || 'Your travel request has been logged! Our front desk concierge will contact you shortly.'}</span>
            </div>
          ) : (
            <form onSubmit={handleTaxi} className="mt-5 grid sm:grid-cols-2 gap-3">
              <input
                required
                type="text"
                value={taxi.name}
                onChange={(e) => setTaxi({ ...taxi, name: e.target.value })}
                placeholder={t?.guide?.taxiName || 'Your Full Name'}
                className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/40 text-xs outline-none focus:border-gold transition-colors"
              />

              <input
                required
                type="tel"
                value={taxi.phone}
                onChange={(e) => setTaxi({ ...taxi, phone: e.target.value })}
                placeholder={t?.guide?.taxiPhone || 'Mobile Number (+91)'}
                className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/40 text-xs outline-none focus:border-gold transition-colors"
              />

              <input
                value={taxi.msg}
                onChange={(e) => setTaxi({ ...taxi, msg: e.target.value })}
                placeholder={t?.guide?.taxiMsg || 'Destination, pickup time, or vehicle preference (e.g. Sedan, SUV)...'}
                className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-white/40 text-xs outline-none focus:border-gold transition-colors"
              />

              <button
                type="submit"
                disabled={submitting}
                className="sm:col-span-2 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gold text-navy font-bold text-xs hover:bg-gold/90 transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
              >
                {submitting ? (
                  <Loader2 size={15} className="animate-spin text-navy" />
                ) : (
                  <Send size={15} />
                )}
                {submitting ? 'Submitting Request...' : t?.guide?.taxiSend || 'Send Travel Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}