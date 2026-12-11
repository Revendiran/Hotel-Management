import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Clock, Utensils, Coffee, Leaf } from 'lucide-react';

const MENU = [
  {
    category: 'South Indian Morning Specials (06:30 AM – 10:30 AM)',
    items: [
      { name: 'Ghee Podi Thatte Idli (2 pcs)', price: '₹90', desc: 'Steamed thick rice cakes doused in aromatic spiced lentil gunpowder and pure ghee, served with coconut chutney & sambar.' },
      { name: 'Special Masala Dosa', price: '₹120', desc: 'Crispy fermented rice-crepe stuffed with spiced potato mash, served with three chutneys.' },
      { name: 'Medhu Vadai (2 pcs)', price: '₹70', desc: 'Crispy fried golden lentil donuts with crushed pepper and ginger.' },
      { name: 'Authentic Kumbakonam Filter Coffee', price: '₹40', desc: 'Freshly decocted chicory-blend coffee with frothy whole milk.' },
    ],
  },
  {
    category: 'South Indian Thali & Lunch (12:30 PM – 03:30 PM)',
    items: [
      { name: 'Sangamam Executive South Indian Meals', price: '₹180', desc: 'Steamed ponni rice, drumstick sambar, rasam, kootu, poriyal, appalam, curd, and sweet payasam.' },
      { name: 'Curd Rice with Pomegranate & Tadka', price: '₹110', desc: 'Tempered probiotic rice with mustard, ginger, green chilies, and fresh grapes/pomegranate.' },
    ],
  },
  {
    category: 'Evening Tiffin & Dinner (06:30 PM – 10:30 PM)',
    items: [
      { name: 'Kal Dosa with Vadacurry', price: '₹130', desc: 'Soft sponge dosas served with spicy traditional chana dal gravy.' },
      { name: 'Chapathi with Vegetable Kurma', price: '₹110', desc: 'Whole wheat flatbreads served with rich coconut-cashew vegetable curry.' },
    ],
  },
];

export default function DiningMenu() {
  return (
    <div className="min-h-screen bg-sand/30">
      <Navbar />
      <section className="pt-28 pb-12 bg-navy text-center text-white px-5">
        <span className="text-gold text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1.5"><Leaf size={14} /> Pure Vegetarian Dining</span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-2">Sangamam Dining & Kitchen</h1>
        <p className="text-white/60 text-sm mt-2 max-w-xl mx-auto">Savor traditional Kongu & South Indian breakfast, lunch thalis, and filter coffee prepared fresh daily.</p>
      </section>

      <section className="py-14 max-w-4xl mx-auto px-5 space-y-8">
        {MENU.map((sec, idx) => (
          <div key={idx} className="bg-white rounded-3xl border border-sand/70 p-6 lg:p-8 shadow-2xs">
            <h3 className="font-display font-bold text-navy text-lg pb-3 border-b border-sand/60">{sec.category}</h3>
            <div className="divide-y divide-sand/50 mt-4">
              {sec.items.map((item, i) => (
                <div key={i} className="py-4 flex justify-between gap-4">
                  <div>
                    <h4 className="font-semibold text-navy text-base">{item.name}</h4>
                    <p className="text-xs text-navy/60 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                  <span className="font-display font-bold text-gold text-base shrink-0">{item.price}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
      <Footer />
    </div>
  );
}