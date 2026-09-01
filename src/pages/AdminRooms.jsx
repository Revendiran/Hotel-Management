import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Save, Loader2, Check } from 'lucide-react';

export default function AdminRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState({}); // id -> { description, base_tariff, available }
  const [saving, setSaving] = useState(null);
  const [savedId, setSavedId] = useState(null);

  useEffect(() => {
    base44.entities.Room.list()
      .then(r => {
        setRooms(r);
        const e = {};
        r.forEach(room => { e[room.id] = { description: room.description, base_tariff: room.base_tariff, available: room.available }; });
        setEditing(e);
      })
      .catch(() => {}).finally(() => setLoading(false));
  }, []);

  const update = (id, k, v) => setEditing(e => ({ ...e, [id]: { ...e[id], [k]: v } }));

  const save = async (room) => {
    setSaving(room.id);
    try {
      const updated = await base44.entities.Room.update(room.id, {
        description: editing[room.id].description,
        base_tariff: Number(editing[room.id].base_tariff),
        available: editing[room.id].available,
      });
      setRooms(rs => rs.map(r => r.id === room.id ? updated : r));
      setSavedId(room.id);
      setTimeout(() => setSavedId(null), 2500);
    } catch (e) {
      alert('Could not save room.');
    } finally {
      setSaving(null);
    }
  };

  if (loading) return <div className="p-8 text-navy/50">Loading rooms…</div>;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-navy">Room Inventory</h1>
      <p className="text-navy/50 text-sm mt-1">Update descriptions, adjust tariffs, and toggle availability for maintenance.</p>

      <div className="mt-5 space-y-4">
        {rooms.map(room => {
          const ed = editing[room.id];
          if (!ed) return null;
          const dirty = ed.description !== room.description || Number(ed.base_tariff) !== room.base_tariff || ed.available !== room.available;
          return (
            <div key={room.id} className="bg-white rounded-2xl border border-sand/60 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src={room.images?.[0]} alt={room.name} className="w-16 h-16 rounded-lg object-cover" />
                  <div>
                    <h3 className="font-display font-bold text-navy">{room.name}</h3>
                    <span className="text-xs text-navy/50">{room.type} · {room.size_sqft} sqft · {room.capacity} guests</span>
                  </div>
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <span className="text-xs font-medium text-navy/60">{ed.available ? 'Available' : 'Maintenance'}</span>
                  <button
                    onClick={() => update(room.id, 'available', !ed.available)}
                    className={`relative w-11 h-6 rounded-full transition-colors ${ed.available ? 'bg-green-500' : 'bg-sand'}`}>
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${ed.available ? 'translate-x-5' : ''}`} />
                  </button>
                </label>
              </div>

              <div className="mt-4 grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-medium text-navy/60">Description</label>
                  <textarea value={ed.description} onChange={e => update(room.id, 'description', e.target.value)} rows={2}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-sand text-sm text-navy outline-none focus:border-gold resize-none" />
                </div>
                <div>
                  <label className="text-xs font-medium text-navy/60">Base Tariff (₹/night)</label>
                  <input type="number" value={ed.base_tariff} onChange={e => update(room.id, 'base_tariff', e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-lg border border-sand text-sm text-navy outline-none focus:border-gold" />
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <button onClick={() => save(room)} disabled={!dirty || saving === room.id}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-navy text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-navy/90 transition-colors">
                  {saving === room.id ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Save Changes
                </button>
                {savedId === room.id && <span className="flex items-center gap-1 text-green-600 text-sm"><Check size={15} /> Saved</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}