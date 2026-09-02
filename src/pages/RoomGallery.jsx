import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/api/supabaseClient';
import { getRoomImages } from '@/lib/imageHelper';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ArrowLeft, Loader2, Sparkles, BedDouble } from 'lucide-react';

export default function RoomGallery() {
  const [galleryItems, setGalleryItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState('All');

  useEffect(() => {
    supabase
      .from('rooms')
      .select('name, type, images, image_url')
      .then(({ data, error }) => {
        if (!error && data) {
          const allPhotos = [];
          data.forEach((room) => {
            const images = getRoomImages(room);
            images.forEach((url, idx) => {
              allPhotos.push({
                url,
                roomName: room.name,
                roomType: room.type,
                index: idx + 1,
              });
            });
          });
          setGalleryItems(allPhotos);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...new Set(galleryItems.map((item) => item.roomType))];

  const filteredItems =
    selectedFilter === 'All'
      ? galleryItems
      : galleryItems.filter((item) => item.roomType === selectedFilter);

  return (
    <div className="min-h-screen bg-sand/20 flex flex-col justify-between">
      <Navbar />

      <main className="pt-28 pb-16 px-5 lg:px-8 max-w-7xl mx-auto w-full flex-1">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-semibold text-navy/60 hover:text-navy">
            <ArrowLeft size={15} /> Back to Overview
          </Link>
          <span className="text-[11px] font-mono text-[#C5A059] font-bold uppercase tracking-widest">
            Sangamam Residency
          </span>
        </div>

        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C5A059]">Visual Tour</span>
          <h1 className="font-display text-3xl font-bold text-navy mt-1">Rooms & Suites Gallery</h1>
          <p className="text-xs text-navy/60 mt-2">
            Explore our spacious accommodations, suites, and premium amenities in Erode.
          </p>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedFilter(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                  selectedFilter === cat
                    ? 'bg-navy text-[#C5A059] shadow-sm'
                    : 'bg-white text-navy/70 border border-sand hover:bg-sand/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-20 flex justify-center">
            <Loader2 className="animate-spin text-[#C5A059]" size={32} />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-sand/60 p-8 max-w-md mx-auto text-navy/50 text-xs">
            No gallery images found for this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, idx) => (
              <div
                key={idx}
                className="group relative rounded-3xl overflow-hidden bg-slate-900 border border-sand/80 shadow-md h-64"
              >
                <img
                  src={item.url}
                  alt={item.roomName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-6 flex flex-col justify-end">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#C5A059]">
                    {item.roomType}
                  </span>
                  <h4 className="text-white font-display font-bold text-base">{item.roomName}</h4>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}