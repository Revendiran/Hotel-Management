import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MapPin, Clock, Phone, MessageCircle } from 'lucide-react';
import { useLang } from '@/lib/LanguageContext';

export default function Footer() {
  const { t } = useLang();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionNav = (e, sectionId) => {
    e.preventDefault();
    if (location.pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  const handleTopClick = (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="bg-[#0f1626] text-white/70 pt-14 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 lg:px-8 pb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gold to-gold/70 flex items-center justify-center font-display font-bold text-navy text-lg">
              S
            </div>
            <span className="font-display font-semibold text-white text-lg">{t.footer.name}</span>
          </div>
          <p className="text-xs leading-relaxed text-white/60">{t.footer.desc}</p>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3">{t.footer.contact}</h4>
          <ul className="space-y-2 text-xs">
            <li className="flex items-start gap-2">
              <MapPin size={14} className="mt-0.5 text-gold shrink-0" />
              <span>{t.footer.addr}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone size={14} className="text-gold shrink-0" />
              <a href="tel:+914242220000" className="hover:text-gold transition-colors">+91 424 222 0000</a>
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle size={14} className="text-gold shrink-0" />
              <a href="https://wa.me/914242220000" target="_blank" rel="noopener noreferrer" className="hover:text-gold transition-colors">WhatsApp 24/7 Concierge</a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3">{t.footer.operations}</h4>
          <ul className="space-y-2 text-xs">
            <li className="flex items-center gap-2">
              <Clock size={14} className="text-gold shrink-0" /> {t.footer.hours}
            </li>
            <li>Check-in: 12:00 PM</li>
            <li>Check-out: 11:00 AM</li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-semibold text-sm mb-3">{t.footer.quickLinks}</h4>
          <ul className="space-y-2 text-xs">
            <li>
              <a href="/#rooms" onClick={(e) => handleSectionNav(e, 'rooms')} className="hover:text-gold transition-colors">
                {t.nav.rooms}
              </a>
            </li>
            <li>
              <a href="/#guide" onClick={(e) => handleSectionNav(e, 'guide')} className="hover:text-gold transition-colors">
                {t.nav.guide}
              </a>
            </li>
            <li>
              <Link to="/contact" className="hover:text-gold transition-colors">
                {t.nav.contact}
              </Link>
            </li>
            <li>
              <Link to="/guest-profile" className="hover:text-gold transition-colors">
                {t.nav.account}
              </Link>
            </li>
            <li>
              <a href="#top" onClick={handleTopClick} className="hover:text-gold transition-colors">
                Top ↑
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-5 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-white/40 gap-3">
          <span>
            © {new Date().getFullYear()} {t.footer.name}. {t.footer.rights}
          </span>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-white/70 transition-colors">
              {t.footer.staffPortal}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}