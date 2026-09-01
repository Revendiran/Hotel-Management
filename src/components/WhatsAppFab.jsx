import React from 'react';
import { MessageCircle } from 'lucide-react';

const WHATSAPP_NUMBER = '919000000000';

export default function WhatsAppFab() {
  const msg = encodeURIComponent("Hello Sangamam Residency, I'd like to enquire about room availability.");
  return (
    <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`} target="_blank" rel="noreferrer"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-[#25D366] text-white shadow-lg shadow-green-900/30 hover:scale-105 transition-transform"
      aria-label="Book via WhatsApp">
      <MessageCircle size={22} />
      <span className="hidden sm:inline font-semibold text-sm">WhatsApp</span>
    </a>
  );
}