import React from 'react';
import { useLang } from '@/lib/LanguageContext';

export default function LanguageToggle() {
  const { lang, setLang } = useLang();

  return (
    <div className="inline-flex items-center rounded-full border border-gold/40 bg-white/10 p-0.5 text-xs font-semibold backdrop-blur-sm">
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2.5 py-1 rounded-full transition-all duration-200 ${
          lang === 'en'
            ? 'bg-gold text-navy shadow-sm'
            : 'text-white/80 hover:text-white'
        }`}
        aria-label="Switch to English"
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('ta')}
        className={`px-2.5 py-1 rounded-full transition-all duration-200 ${
          lang === 'ta'
            ? 'bg-gold text-navy shadow-sm'
            : 'text-white/80 hover:text-white'
        }`}
        aria-label="தமிழுக்கு மாற்றவும்"
      >
        தமிழ்
      </button>
    </div>
  );
}