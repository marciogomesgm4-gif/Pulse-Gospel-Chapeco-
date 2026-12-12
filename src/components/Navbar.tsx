import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Pause, Play, X } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { OFFICIAL_LOGO_IMAGE } from '../data/seedData';
import type { NavSection } from '../types/radio';

interface NavbarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

const PRIMARY_LINKS: { id: NavSection; label: string }[] = [
  { id: 'inicio', label: 'Início' },
  { id: 'programacao', label: 'Programação' },
  { id: 'pedir-musica', label: 'Pedir Música' },
  { id: 'oracoes', label: 'Orações' },
];

const MORE_LINKS: { id: NavSection; label: string }[] = [
  { id: 'ao-vivo', label: 'Ouça ao Vivo' },
  { id: 'testemunhos', label: 'Testemunhos' },
  { id: 'noticias', label: 'Notícias' },
  { id: 'anuncie', label: 'Anuncie Conosco' },
  { id: 'contato', label: 'Contato' },
  { id: 'admin', label: 'Painel Admin' },
];

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const { isPlaying, togglePlay } = useAudioPlayer();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNav = (section: NavSection) => {
    onNavigate(section);
    setMobileOpen(false);
    setMoreOpen(false);
  };

  return (
    <header className="md:sticky md:top-0 z-40 bg-[#08152B]/95 backdrop-blur-md border-b border-[#8DA4C4]/15">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3 lg:gap-8">
        {/* Zone 1: Single-line Brand Logo & Wordmark */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            handleNav('inicio');
          }}
          className="inline-flex items-center gap-2.5 text-white font-display font-bold text-base sm:text-lg tracking-tight whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#27D5F5] rounded"
        >
          <img
            src={OFFICIAL_LOGO_IMAGE}
            alt="Logo oficial Rádio Pulse Gospel Chapecó"
            className="w-9 h-9 rounded-lg object-cover border border-[#27D5F5]/30 shrink-0"
          />
          <span>Pulse Gospel</span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-6">
          {PRIMARY_LINKS.map((link) => {
            const active = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(link.id);
                }}
                className={`text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                  active
                    ? 'text-white border-[#27D5F5]'
                    : 'text-[#8DA4C4] border-transparent hover:text-white hover:border-[#8DA4C4]/40'
                }`}
              >
                {link.label}
              </a>
            );
          })}

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap shrink-0 pb-0.5 transition-colors border-b-2 ${
                MORE_LINKS.some((m) => m.id === activeSection)
                  ? 'text-white border-[#27D5F5]'
                  : 'text-[#8DA4C4] border-transparent hover:text-white'
              }`}
            >
              <span>Explorar</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {moreOpen && (
              <div className="absolute right-0 mt-3 w-52 bg-[#102744] border border-[#8DA4C4]/20 rounded-xl shadow-2xl py-2 z-50">
                {MORE_LINKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors whitespace-nowrap ${
                      activeSection === item.id
                        ? 'text-[#27D5F5] bg-[#08152B]/60 font-semibold'
                        : 'text-[#8DA4C4] hover:text-white hover:bg-[#08152B]/40'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={togglePlay}
            className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27D5F5] ${
              isPlaying
                ? 'bg-[#E6BD62] text-[#08152B] hover:bg-[#efd084]'
                : 'bg-[#27D5F5] text-[#08152B] hover:bg-[#5ce0f8]'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isPlaying ? 'Pausar' : 'Ouvir Ao Vivo'}</span>
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#8DA4C4]/20 text-white hover:bg-[#102744] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Menu móvel"
          className="lg:hidden bg-[#102744] border-t border-[#8DA4C4]/15 px-4 py-4 grid grid-cols-2 gap-2"
        >
          {[...PRIMARY_LINKS, ...MORE_LINKS].map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-[44px] ${
                  active
                    ? 'bg-[#08152B] text-[#27D5F5] border border-[#27D5F5]/30'
                    : 'text-[#8DA4C4] hover:text-white hover:bg-[#08152B]/50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
