import React from 'react';
import { MapPin, Clock, Phone, MessageCircle } from 'lucide-react';
import { useLang } from '@/lib/LanguageContext';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer id="contact" className="bg-[#0f1626] text-white/70">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 py-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gold to-gold/70 flex items-center justify-center font-display font-bold text-navy text-lg">S</div>
            <span className="font-display font-semibold text-white text-lg">{t.footer.name}</span>
          </div>
          <p className="text-sm leading-relaxed">Premium lodging for business, pilgrimage, and transit travelers in Erode, Tamil Nadu.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Contact</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2"><MapPin size={15} className="mt-0.5 text-gold shrink-0" /> {t.footer.addr}</li>
            <li className="flex items-center gap-2"><Phone size={15} className="text-gold" /> +91 90000 00000</li>
            <li className="flex items-center gap-2"><MessageCircle size={15} className="text-gold" /> WhatsApp 24/7</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Hours</h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2"><Clock size={15} className="text-gold" /> {t.footer.hours}</li>
            <li>Check-in: 12:00 PM</li>
            <li>Check-out: 11:00 AM</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold text-sm mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#rooms" className="hover:text-gold transition-colors">{t.nav.rooms}</a></li>
            <li><a href="#guide" className="hover:text-gold transition-colors">{t.nav.guide}</a></li>
            <li><a href="#top" className="hover:text-gold transition-colors">Top</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/40">
        © {new Date().getFullYear()} {t.footer.name}. {t.footer.rights}
      </div>
    </footer>
  );
}