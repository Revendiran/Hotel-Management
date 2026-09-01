import React from 'react';
import { useLang } from '@/lib/LanguageContext';

export default function LanguageToggle() {
  const { lang, setLang } = useLang();
  return (
    <div className="inline-flex items-center rounded-full border border-gold/40 bg-white/5 p-0.5 text-xs font-medium">
      <button
        onClick={() => setLang('en')}
        className={`px-3 py-1 rounded-full transition-all ${lang === 'en' ? 'bg-gold text-navy' : 'text-foreground/70 hover:text-foreground'}`}
      >
        EN
      </button>
      <button
        onClick={() => setLang('ta')}
        className={`px-3 py-1 rounded-full transition-all ${lang === 'ta' ? 'bg-gold text-navy' : 'text-foreground/70 hover:text-foreground'}`}
      >
        தமிழ்
      </button>
    </div>
  );
}