import React from 'react';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppFab() {
  const phoneNumber = '914242220000';
  const defaultText = encodeURIComponent('Hello Sangamam Residency, I would like to inquire about room reservations.');
  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${defaultText}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white px-4 py-3 rounded-full shadow-xl shadow-green-900/20 transition-all transform hover:scale-105"
    >
      <MessageCircle size={22} className="fill-white" />
      <span className="text-xs font-bold tracking-wide hidden sm:inline-block">Chat with Concierge</span>
    </a>
  );
}