import React, { useState, useEffect } from 'react';
import { supabase } from '@/api/supabaseClient';
import { getRoomImages } from '@/lib/imageHelper';
import { 
  Users, 
  Wifi, 
  Wind, 
  Tv, 
  BedDouble, 
  ChevronLeft, 
  ChevronRight, 
  Loader2, 
  Calendar,
  Sparkles
} from 'lucide-react';

export default function RoomList({ onSelectRoom }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from('rooms')
      .select('*')
      .eq('available', true)
      .order('base_tariff', { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) {
          setRooms(data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-navy/60 gap-3">
        <Loader2 className="animate-spin text-[#C5A059]" size={32} />
        <span className="text-sm font-semibold tracking-wide">Loading available accommodations…</span>
      </div>
    );
  }

  if (rooms.length === 0) {
    return (
      <div className="py-16 text-center text-navy/50 bg-white rounded-3xl border border-sand/60 p-8 max-w-lg mx-auto">
        <BedDouble size={36} className="mx-auto text-sand mb-2" />
        <h3 className="font-display text-lg font-bold text-navy">No Rooms Currently Available</h3>
        <p className="text-xs text-navy/60 mt-1">Please check back shortly or contact our front desk directly.</p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
      {rooms.map((room) => (
        <GuestRoomCard key={room.id} room={room} onBook={() => onSelectRoom && onSelectRoom(room)} />
      ))}
    </div>
  );
}

function GuestRoomCard({ room, onBook }) {
  const images = getRoomImages(room);
  const [photoIndex, setPhotoIndex] = useState(0);

  const nextPhoto = (e) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev + 1) % images.length);
  };

  const prevPhoto = (e) => {
    e.stopPropagation();
    setPhotoIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="bg-white rounded-3xl border border-sand/80 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between group">
      <div>
        {/* Photo Gallery Banner */}
        <div className="h-56 bg-slate-900 relative overflow-hidden">
          <img
            src={images[photoIndex]}
            alt={room.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80';
            }}
          />

          {/* Carousel Arrows (only if multiple photos exist) */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevPhoto}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-navy/70 hover:bg-navy text-white flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={nextPhoto}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-navy/70 hover:bg-navy text-white flex items-center justify-center backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight size={18} />
              </button>

              {/* Photo Dots */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-navy/60 backdrop-blur-md px-2.5 py-1 rounded-full">
                {images.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all ${
                      photoIndex === idx ? 'bg-[#C5A059] w-3.5' : 'bg-white/50 w-1.5'
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Category Badge */}
          <div className="absolute top-3 left-3">
            <span className="text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full bg-navy/85 text-white backdrop-blur-md border border-white/10">
              {room.type}
            </span>
          </div>
        </div>

        {/* Room Info */}
        <div className="p-6 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-lg text-navy">{room.name}</h3>
              <span className="text-xs text-navy/50 flex items-center gap-1.5 mt-0.5">
                <Users size={13} className="text-[#C5A059]" /> Fits up to {room.capacity || 2} Guests
              </span>
            </div>

            <div className="text-right">
              <div className="text-xl font-bold text-navy">
                ₹{Number(room.base_tariff || 0).toLocaleString('en-IN')}
              </div>
              <span className="text-[10px] text-navy/50 font-medium">/ 24 Hours</span>
            </div>
          </div>

          {room.description && (
            <p className="text-xs text-navy/70 line-clamp-2 leading-relaxed">
              {room.description}
            </p>
          )}

          {/* Amenities Badges */}
          {Array.isArray(room.amenities) && room.amenities.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {room.amenities.slice(0, 4).map((amenity, i) => (
                <span
                  key={i}
                  className="text-[10px] font-medium px-2 py-0.5 rounded-lg bg-sand/30 text-navy/70 border border-sand/50"
                >
                  {amenity}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Booking Action Button */}
      <div className="p-6 pt-0">
        <button
          type="button"
          onClick={onBook}
          className="w-full py-3 rounded-2xl bg-navy text-white text-xs font-bold hover:bg-[#C5A059] hover:text-navy transition-all duration-200 flex items-center justify-center gap-2 shadow-xs"
        >
          <Calendar size={14} /> Select & Reserve
        </button>
      </div>
    </div>
  );
}