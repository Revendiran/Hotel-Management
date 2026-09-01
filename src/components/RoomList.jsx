import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useLang } from '@/lib/LanguageContext';
import RoomCard from './RoomCard';

export default function RoomList({ onBook, searchQuery }) {
  const { t } = useLang();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Room.list()
      .then(setRooms)
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = searchQuery?.roomType
    ? rooms.filter(r => r.type === searchQuery.roomType)
    : rooms;

  return (
    <section id="rooms" className="py-20 lg:py-28 bg-sand/30">
      <div className="max-w-7xl mx-auto px-5 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-gold text-sm font-semibold tracking-widest uppercase">Sangamam Residency</span>
          <h2 className="mt-2 font-display text-3xl lg:text-4xl font-bold text-navy">{t.rooms.title}</h2>
          <p className="mt-3 text-navy/60">{t.rooms.subtitle}</p>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-96 rounded-2xl bg-sand/50 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(r => <RoomCard key={r.id} room={r} onBook={onBook} />)}
          </div>
        )}
      </div>
    </section>
  );
}