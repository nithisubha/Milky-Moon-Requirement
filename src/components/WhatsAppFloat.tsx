import React from 'react';
import { MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '../data/siteData';
import { trackButtonClick } from '../lib/analytics';

export const WhatsAppFloat: React.FC = () => {
  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackButtonClick('WhatsApp Contact')}
      aria-label="Enquire on WhatsApp"
      className="fixed bottom-6 right-6 z-50 group flex items-center gap-2.5 rounded-full bg-[#25D366] p-3.5 text-white shadow-xl shadow-[#25D366]/35 transition-all duration-300 hover:scale-105 hover:bg-[#1ebe5d] focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2 sm:px-5 sm:py-3.5"
    >
      <span className="absolute inset-0 rounded-full bg-[#25D366] animate-pulse-ring -z-10" />
      <MessageCircle className="h-6 w-6 fill-white/15" />
      <span className="hidden text-sm font-semibold sm:inline">
        WhatsApp Enquiry
      </span>
    </a>
  );
};
