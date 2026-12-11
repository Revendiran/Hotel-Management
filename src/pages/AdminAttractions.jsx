import React, { useState, useEffect } from 'react';
import { supabase } from '@/api/supabaseClient';
import { Plus, Trash2, MapPin, Loader2 } from 'lucide-react';

const CATEGORIES = ['Transit', 'Textile Hub', 'Pilgrimage', 'Heritage', 'Nature'];

export default function AdminAttractions() {
  const [attractions, setAttractions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', category: 'Transit', distance: '', description: '', image_url: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchAttractions = () => {
    setLoading(true);
    supabase.from('attractions').select('*').order('created_at', { ascending: false })
      .then(({ data }) => setAttractions(data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchAttractions(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { error } = await supabase.from('attractions').insert([form]);
      if (error) throw error;
      setForm({ name: '', category: 'Transit', distance: '', description: '', image_url: '' });
      fetchAttractions();
    } catch (err) {
      alert(err.message || 'Could not add attraction');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this tourist attraction?')) return;
    await supabase.from('attractions').delete().eq('id', id);
    fetchAttractions();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Erode Tourist Spots & Hubs</h1>
        <p className="text-navy/50 text-sm mt-1">Manage destination spots, transit points, and temple distances displayed to guests.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <form onSubmit={handleAdd} className="bg-white rounded-3xl border border-sand/70 p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-navy text-base flex items-center gap-2"><Plus size={16} className="text-gold" /> Add New Attraction</h3>

          <div>
            <label className="text-xs font-medium text-navy/60">Spot Name</label>
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Texvalley Market"
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-navy/60">Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-sand bg-white text-sm text-navy outline-none focus:border-gold">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-navy/60">Distance</label>
              <input required value={form.distance} onChange={e => setForm({ ...form, distance: e.target.value })} placeholder="e.g. 4.2 km"
                className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-navy/60">Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} placeholder="Brief details about the place..."
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold resize-none" />
          </div>

          <div>
            <label className="text-xs font-medium text-navy/60">Image URL (Optional)</label>
            <input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} placeholder="https://images.unsplash.com/..."
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold" />
          </div>

          <button disabled={submitting} type="submit" className="w-full py-2.5 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-navy/90 transition-colors flex items-center justify-center gap-2">
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />} Save Attraction
          </button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-semibold text-navy text-base">Active Attractions Directory ({attractions.length})</h3>
          {loading ? (
            <div className="p-8 text-center text-navy/40">Loading directory…</div>
          ) : attractions.length === 0 ? (
            <div className="p-8 bg-white rounded-3xl border border-sand text-center text-sm text-navy/50">No attractions added yet.</div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {attractions.map(att => (
                <div key={att.id} className="bg-white rounded-2xl border border-sand/70 p-4 shadow-2xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between">
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-gold/15 text-gold font-semibold uppercase">{att.category}</span>
                      <button onClick={() => handleDelete(att.id)} className="text-navy/30 hover:text-red-600 transition-colors"><Trash2 size={15} /></button>
                    </div>
                    <h4 className="font-display font-bold text-navy text-base mt-2">{att.name}</h4>
                    <p className="text-xs text-navy/60 mt-1 line-clamp-2">{att.description}</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-sand/50 text-xs font-medium text-navy/70 flex items-center gap-1">
                    <MapPin size={12} className="text-gold" /> {att.distance} from hotel
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}