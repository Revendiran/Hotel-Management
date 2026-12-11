import React, { useState, useEffect } from 'react';
import { supabase } from '@/api/supabaseClient';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Star, CheckCircle, MessageSquarePlus, Loader2 } from 'lucide-react';

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ guest_name: '', guest_location: '', rating: 5, comment: '', stay_type: 'Business Stay' });
  const [sent, setSent] = useState(false);

  const fetchReviews = () => {
    supabase.from('reviews').select('*').eq('approved', true).order('created_at', { ascending: false })
      .then(({ data }) => setReviews(data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchReviews(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await supabase.from('reviews').insert([form]);
    setSent(true);
    setForm({ guest_name: '', guest_location: '', rating: 5, comment: '', stay_type: 'Business Stay' });
    setTimeout(() => setSent(false), 5000);
    fetchReviews();
  };

  return (
    <div className="min-h-screen bg-sand/30">
      <Navbar />
      <section className="pt-28 pb-12 bg-navy text-center text-white px-5">
        <span className="text-gold text-xs font-bold uppercase tracking-widest">Verified Guest Feedback</span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">Guest Testimonials</h1>
        <p className="text-white/60 text-sm mt-2 max-w-xl mx-auto">Read what travelers, pilgrims, and business professionals say about their stay at Sangamam Residency.</p>
      </section>

      <section className="py-14 max-w-5xl mx-auto px-5 grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-display text-xl font-bold text-navy">Recent Traveler Reviews</h2>
          {loading ? (
            <div className="p-10 text-center text-navy/40">Loading reviews…</div>
          ) : reviews.length === 0 ? (
            <div className="p-8 bg-white rounded-3xl border border-sand text-navy/40 text-sm">Be the first to leave a review!</div>
          ) : (
            reviews.map(r => (
              <div key={r.id} className="bg-white rounded-3xl border border-sand/70 p-6 shadow-2xs space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-display font-bold text-navy text-base">{r.guest_name}</h4>
                    <span className="text-xs text-navy/50">{r.guest_location || 'India'} · {r.stay_type}</span>
                  </div>
                  <div className="flex text-amber-400">
                    {[...Array(r.rating)].map((_, i) => <Star key={i} size={15} fill="currentColor" />)}
                  </div>
                </div>
                <p className="text-sm text-navy/70 leading-relaxed italic">"{r.comment}"</p>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-sand/70 p-6 shadow-sm space-y-4 h-fit">
          <h3 className="font-semibold text-navy text-base flex items-center gap-2"><MessageSquarePlus size={16} className="text-gold" /> Write a Review</h3>
          <div>
            <label className="text-xs font-medium text-navy/60">Your Name</label>
            <input required value={form.guest_name} onChange={e => setForm({ ...form, guest_name: e.target.value })} placeholder="Suresh Kumar"
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold" />
          </div>
          <div>
            <label className="text-xs font-medium text-navy/60">Rating</label>
            <select value={form.rating} onChange={e => setForm({ ...form, rating: Number(e.target.value) })}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand bg-white text-sm text-navy outline-none focus:border-gold">
              <option value={5}>⭐⭐⭐⭐⭐ (5 - Exceptional)</option>
              <option value={4}>⭐⭐⭐⭐ (4 - Very Good)</option>
              <option value={3}>⭐⭐⭐ (3 - Average)</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-navy/60">Your Experience</label>
            <textarea required value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })} rows={4} placeholder="Tell us about the room, cleanliness, and service..."
              className="mt-1 w-full px-3 py-2 rounded-xl border border-sand text-sm text-navy outline-none focus:border-gold resize-none" />
          </div>
          <button type="submit" className="w-full py-2.5 rounded-xl bg-navy text-white text-sm font-semibold hover:bg-navy/90 transition-colors">
            Submit Review
          </button>
          {sent && <div className="text-xs text-green-700 bg-green-50 p-2 rounded-lg text-center font-medium">Thank you! Your review has been submitted.</div>}
        </form>
      </section>
      <Footer />
    </div>
  );
}