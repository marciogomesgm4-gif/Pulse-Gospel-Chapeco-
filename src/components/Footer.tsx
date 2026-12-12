import React from 'react';
import { Instagram, Facebook, Youtube, MessageCircle, Lock } from 'lucide-react';
import { OFFICIAL_LOGO_IMAGE } from '../data/seedData';
import { trackStationMetric } from '../services/radioService';
import type { NavSection, StationConfig } from '../types/radio';
import { formatWhatsAppUrl } from '../utils/radioLogic';

interface FooterProps {
  stationConfig: StationConfig;
  onNavigate: (section: NavSection) => void;
}

export const Footer: React.FC<FooterProps> = ({ stationConfig, onNavigate }) => {
  const whatsappUrl = formatWhatsAppUrl(
    stationConfig.whatsappNumber,
    'Olá, Rádio Pulse Gospel Chapecó!',
  );

  return (
    <footer className="bg-[#061021] border-t border-[#8DA4C4]/15 pt-14 pb-28">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#8DA4C4]/15">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3.5">
              <img
                src={OFFICIAL_LOGO_IMAGE}
                alt="Logo oficial Rádio Pulse Gospel Chapecó"
                className="w-12 h-12 rounded-xl object-cover border border-[#E6BD62]/30 shrink-0"
              />
              <div>
                <div className="font-display text-xl font-bold text-white">
                  {stationConfig.stationName}
                </div>
                <p className="text-sm text-[#E6BD62] font-medium">
                  {stationConfig.slogan}
                </p>
              </div>
            </div>
            <p className="text-sm text-[#8DA4C4] leading-relaxed max-w-md">
              {stationConfig.city} · Transmissão gospel 24 horas levando louvor, esperança e a Palavra de Deus para todo o Brasil.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {stationConfig.instagramUrl && (
                <a
                  href={stationConfig.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram oficial"
                  className="w-10 h-10 rounded-lg bg-[#102744] border border-[#8DA4C4]/20 flex items-center justify-center text-[#8DA4C4] hover:text-[#27D5F5] hover:border-[#27D5F5]/40 transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {stationConfig.facebookUrl && (
                <a
                  href={stationConfig.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook oficial"
                  className="w-10 h-10 rounded-lg bg-[#102744] border border-[#8DA4C4]/20 flex items-center justify-center text-[#8DA4C4] hover:text-[#27D5F5] hover:border-[#27D5F5]/40 transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {stationConfig.youtubeUrl && (
                <a
                  href={stationConfig.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube oficial"
                  className="w-10 h-10 rounded-lg bg-[#102744] border border-[#8DA4C4]/20 flex items-center justify-center text-[#8DA4C4] hover:text-[#27D5F5] hover:border-[#27D5F5]/40 transition-colors"
                >
                  <Youtube className="w-4 h-4" />
                </a>
              )}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp da emissora"
                onClick={() => void trackStationMetric('whatsappClicks')}
                className="w-10 h-10 rounded-lg bg-[#102744] border border-[#8DA4C4]/20 flex items-center justify-center text-[#8DA4C4] hover:text-[#27D5F5] hover:border-[#27D5F5]/40 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="font-display text-sm font-semibold text-white">Rádio e Comunidade</h2>
            <ul className="space-y-2 text-sm text-[#8DA4C4]">
              {(
                [
                  ['ao-vivo', 'Ouça ao Vivo'],
                  ['programacao', 'Grade de Programação'],
                  ['pedir-musica', 'Pedir Música'],
                  ['oracoes', 'Pedidos de Oração'],
                  ['testemunhos', 'Mural de Testemunhos'],
                ] as [NavSection, string][]
              ).map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(id)}
                    className="hover:text-white transition-colors"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h2 className="font-display text-sm font-semibold text-white">Institucional</h2>
            <ul className="space-y-2 text-sm text-[#8DA4C4]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('noticias')}
                  className="hover:text-white transition-colors"
                >
                  Notícias e Eventos
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('anuncie')}
                  className="hover:text-white transition-colors"
                >
                  Anuncie Conosco
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contato')}
                  className="hover:text-white transition-colors"
                >
                  Contato e Atendimento
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacidade')}
                  className="hover:text-white transition-colors"
                >
                  Política de Privacidade (LGPD)
                </button>
              </li>
              <li className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E6BD62] hover:text-[#efd084] transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Painel Administrativo</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#8DA4C4]">
          <p>© {new Date().getFullYear()} {stationConfig.stationName}. Todos os direitos reservados.</p>
          <p>{stationConfig.contactEmail}</p>
        </div>
      </div>
    </footer>
  );
};
