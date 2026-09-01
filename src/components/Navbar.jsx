import React, { useState, useEffect } from 'react';
import { Menu, X, Phone, UserCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLang } from '@/lib/LanguageContext';
import LanguageToggle from './LanguageToggle';

export default function Navbar({ onBookClick }) {
  const { t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { label: t.nav.rooms, href: '#rooms' },
    { label: t.nav.guide, href: '#guide' },
    { label: t.nav.booking, href: '#booking' },
    { label: t.nav.contact, to: '/contact' },
  ];

  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${scrolled ? 'bg-navy/95 backdrop-blur-md shadow-lg shadow-navy/20' : 'bg-transparent'}`}>
      <nav className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-gold to-gold/70 flex items-center justify-center font-display font-bold text-navy text-lg">S</div>
          <span className="font-display font-semibold text-white tracking-wide text-lg">Sangamam</span>
        </a>

        <div className="hidden md:flex items-center gap-8">
          {links.map(l => (
            l.to
              ? <Link key={l.to} to={l.to} className="text-sm text-white/80 hover:text-gold transition-colors font-medium">{l.label}</Link>
              : <a key={l.href} href={l.href} className="text-sm text-white/80 hover:text-gold transition-colors font-medium">{l.label}</a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-4">
          <LanguageToggle />
          <Link to="/guest-profile" className="flex items-center gap-1.5 text-white/80 hover:text-gold text-sm transition-colors">
            <UserCircle size={17} /> Account
          </Link>
          <button onClick={onBookClick} className="px-5 py-2 rounded-full bg-gold text-navy text-sm font-semibold hover:bg-gold/90 transition-colors">
            {t.nav.booking}
          </button>
        </div>

        <button className="md:hidden text-white" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden bg-navy/98 backdrop-blur-md border-t border-white/10">
          <div className="px-5 py-4 flex flex-col gap-3">
            {links.map(l => (
              l.to
                ? <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="text-white/80 hover:text-gold py-1.5">{l.label}</Link>
                : <a key={l.href} href={l.href} onClick={() => setOpen(false)} className="text-white/80 hover:text-gold py-1.5">{l.label}</a>
            ))}
            <div className="flex items-center justify-between pt-2">
              <LanguageToggle />
              <div className="flex items-center gap-3">
                <Link to="/guest-profile" onClick={() => setOpen(false)} className="flex items-center gap-1.5 text-white/80 text-sm"><UserCircle size={17} /> Account</Link>
                <button onClick={() => { setOpen(false); onBookClick(); }} className="px-5 py-2 rounded-full bg-gold text-navy text-sm font-semibold">{t.nav.booking}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}