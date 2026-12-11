import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Wifi, Zap, Car, Coffee, ShieldCheck, Clock, Wind, Tv } from 'lucide-react';

const AMENITIES = [
  { icon: Wifi, title: 'High-Speed Optical Wi-Fi', desc: 'Complimentary high-speed fiber internet throughout all rooms and banquet areas.' },
  { icon: Zap, title: '24/7 Power Backup', desc: 'Uninterrupted heavy-duty generator backup ensuring constant air conditioning and lighting.' },
  { icon: Car, title: 'EV Charging & Parking', desc: 'Secure on-premise parking with dedicated EV charging points for electric vehicles.' },
  { icon: Coffee, title: 'Pure-Veg Dining & Room Service', desc: 'Authentic South Indian breakfast and daily hot beverages served to your room.' },
  { icon: Wind, title: 'Silent Air Conditioning', desc: 'Individual climate-controlled split AC units in every guest accommodation.' },
  { icon: Clock, title: '24-Hour Front Desk', desc: 'Round-the-clock concierge, express check-in, taxi dispatch, and luggage storage.' },
];

export default function AmenitiesGuide() {
  return (
    <div className="min-h-screen bg-sand/30">
      <Navbar />
      <section className="pt-28 pb-12 bg-navy text-center text-white px-5">
        <span className="text-gold text-xs font-bold uppercase tracking-widest">Comfort & Convenience</span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">Hotel Amenities Directory</h1>
        <p className="text-white/60 text-sm mt-2 max-w-xl mx-auto">Discover all in-room and on-site facilities crafted for business and transit travelers.</p>
      </section>

      <section className="py-14 max-w-6xl mx-auto px-5 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {AMENITIES.map((item, i) => {
            const Icon = item.icon;
            return (
              <div key={i} className="bg-white rounded-3xl border border-sand/70 p-6 shadow-2xs space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-gold/15 text-gold flex items-center justify-center">
                  <Icon size={24} />
                </div>
                <h3 className="font-display font-bold text-navy text-lg">{item.title}</h3>
                <p className="text-sm text-navy/60 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
      <Footer />
    </div>
  );
}