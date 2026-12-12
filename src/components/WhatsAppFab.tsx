import React from 'react';
import { MessageCircle } from 'lucide-react';
import { trackStationMetric } from '../services/radioService';
import { formatWhatsAppUrl } from '../utils/radioLogic';

interface WhatsAppFabProps {
  whatsappNumber: string;
  stationName: string;
}

export const WhatsAppFab: React.FC<WhatsAppFabProps> = ({ whatsappNumber, stationName }) => {
  const url = formatWhatsAppUrl(
    whatsappNumber,
    `Olá, ${stationName}! Gostaria de participar da programação.`,
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a Rádio Pulse Gospel pelo WhatsApp"
      onClick={() => {
        void trackStationMetric('whatsappClicks');
      }}
      className="fixed bottom-24 right-4 sm:right-6 z-30 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#16A34A] text-white font-semibold text-sm shadow-lg shadow-black/40 hover:bg-[#15803d] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp da Rádio</span>
    </a>
  );
};
