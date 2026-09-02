import React, { useState } from 'react';
import { Search, Calendar, Users } from 'lucide-react';
import { useLang } from '@/lib/LanguageContext';

export default function Hero({ onSearch }) {
  const { t } = useLang();
  const [checkIn, setCheckIn] = useState(new Date().toISOString().split('T')[0]);
  const [checkOut, setCheckOut] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [guests, setGuests] = useState(1);

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch({ checkIn, checkOut, guests: Number(guests) });
    }
  };

  return (
    <section className="relative min-h-[90vh] bg-navy flex items-center justify-center pt-24 pb-16 px-5 lg:px-8 overflow-hidden">
      <div
        className="absolute inset-0 opacity-15 bg-cover bg-center"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=80)',
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/90 to-transparent" />

      <div className="relative max-w-5xl mx-auto text-center z-10">
        <span className="inline-block px-4 py-1.5 rounded-full bg-gold/15 text-gold text-xs font-semibold uppercase tracking-widest border border-gold/30">
          {t.hero.tagline}
        </span>
        <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
          {t.hero.title}
        </h1>
        <p className="mt-4 text-base sm:text-lg text-white/70 max-w-2xl mx-auto font-normal">
          {t.hero.subtitle}
        </p>

        {/* Quick Search Card */}
        <form
          onSubmit={handleSearch}
          className="mt-8 bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-2xl border border-sand/80 grid grid-cols-1 sm:grid-cols-4 gap-4 items-end text-left"
        >
          <div>
            <label className="text-xs font-semibold text-navy/60 flex items-center gap-1.5">
              <Calendar size={13} className="text-gold" /> {t.hero.checkIn}
            </label>
            <input
              type="date"
              required
              value={checkIn}
              onChange={(e) => {
                setCheckIn(e.target.value);
                if (new Date(e.target.value) >= new Date(checkOut)) {
                  const nextDay = new Date(new Date(e.target.value).getTime() + 86400000);
                  setCheckOut(nextDay.toISOString().split('T')[0]);
                }
              }}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-navy text-xs sm:text-sm outline-none focus:border-gold font-medium"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-navy/60 flex items-center gap-1.5">
              <Calendar size={13} className="text-gold" /> {t.hero.checkOut}
            </label>
            <input
              type="date"
              required
              min={checkIn}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-navy text-xs sm:text-sm outline-none focus:border-gold font-medium"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-navy/60 flex items-center gap-1.5">
              <Users size={13} className="text-gold" /> {t.hero.guests}
            </label>
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-navy text-xs sm:text-sm outline-none focus:border-gold bg-white font-medium"
            >
              {[1, 2, 3, 4].map((g) => (
                <option key={g} value={g}>
                  {g} {t.rooms.capacity}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full h-10 sm:h-11 rounded-xl bg-gold text-navy font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 hover:bg-gold/90 transition-colors shadow-sm"
          >
            <Search size={16} /> {t.hero.search}
          </button>
        </form>
      </div>
    </section>
  );
}