import React from 'react';
import { Wifi, Car, Zap, Snowflake, UtensilsCrossed, ArrowUpDown, BatteryCharging, ParkingSquare } from 'lucide-react';
import { useLang } from '@/lib/LanguageContext';

const amenityIcon = (a) => {
  const map = {
    'AC': Snowflake, 'High-speed Wi-Fi': Wifi, 'Free Parking': ParkingSquare,
    'EV Charging': BatteryCharging, 'Lift': ArrowUpDown, '24/7 Power Backup': Zap,
    'Pure Veg Restaurant': UtensilsCrossed, 'In-house Dining': UtensilsCrossed,
  };
  return map[a] || Car;
};

export default function RoomCard({ room, onBook }) {
  const { t } = useLang();
  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-sand/60 shadow-sm hover:shadow-xl hover:shadow-navy/10 transition-all duration-500 flex flex-col">
      <div className="relative h-56 overflow-hidden">
        <img src={room.images?.[0]} alt={room.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-navy/90 text-gold text-xs font-semibold backdrop-blur-sm">{room.type}</div>
        <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-white/95 backdrop-blur-sm text-navy font-bold text-sm">
          ₹{room.base_tariff.toLocaleString('en-IN')}<span className="text-navy/50 font-normal text-xs"> {t.rooms.perNight}</span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-display text-xl font-bold text-navy">{room.name}</h3>
        <p className="mt-1.5 text-sm text-navy/60 leading-relaxed line-clamp-2">{room.description}</p>

        <div className="mt-3 flex items-center gap-4 text-xs text-navy/70">
          <span className="flex items-center gap-1"><Snowflake size={14} /> {room.bed_config}</span>
          <span>{room.capacity} {t.rooms.capacity}</span>
          <span>{room.size_sqft} {t.rooms.size}</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {room.amenities?.slice(0, 5).map(a => {
            const Icon = amenityIcon(a);
            return (
              <span key={a} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sand/70 text-navy/70 text-[11px] font-medium">
                <Icon size={12} /> {a}
              </span>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-sand/60 flex items-center gap-3 mt-auto">
          <button onClick={() => onBook(room)} className="flex-1 px-4 py-2.5 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-gold hover:text-navy transition-colors">
            {t.rooms.bookNow}
          </button>
        </div>
      </div>
    </div>
  );
}