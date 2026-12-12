import React from 'react';
import { Pause, Play, Radio, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { OFFICIAL_LOGO_IMAGE } from '../data/seedData';
import type { NavSection, Program, StationConfig } from '../types/radio';

interface PersistentPlayerProps {
  stationConfig: StationConfig;
  currentProgram: Program | null;
  onOpenLivePage: (section: NavSection) => void;
}

export const PersistentPlayer: React.FC<PersistentPlayerProps> = ({
  stationConfig,
  currentProgram,
  onOpenLivePage,
}) => {
  const {
    connectionState,
    isPlaying,
    isDemoAudio,
    nowPlayingTitle,
    volume,
    isMuted,
    errorMessage,
    togglePlay,
    setVolume,
    toggleMute,
    reconnect,
  } = useAudioPlayer();

  const statusLabel =
    connectionState === 'playing'
      ? 'AO VIVO'
      : connectionState === 'connecting'
        ? 'CONECTANDO'
        : connectionState === 'reconnecting'
          ? 'RECONECTANDO'
          : connectionState === 'error'
            ? 'SEM SINAL'
            : 'NO AR 24H';

  const primaryLine = nowPlayingTitle || (currentProgram ? currentProgram.title : stationConfig.stationName);
  const secondaryLine = currentProgram
    ? `${currentProgram.title} · ${currentProgram.host}`
    : stationConfig.currentTrack || 'Sintonize a Fé, Sinta a Vida';

  return (
    <aside
      aria-label="Player de rádio ao vivo"
      className="fixed bottom-0 inset-x-0 z-40 bg-[#08152B]/95 backdrop-blur-lg border-t border-[#8DA4C4]/20"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-[68px] md:h-[76px] flex items-center justify-between gap-4">
        {/* Left: Play/Pause + Artwork + Live Telemetry + Show Info */}
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar rádio ao vivo' : 'Reproduzir rádio ao vivo'}
            className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27D5F5] ${
              isPlaying
                ? 'bg-[#E6BD62] text-[#08152B] hover:bg-[#efd084]'
                : 'bg-[#27D5F5] text-[#08152B] hover:bg-[#5ce0f8]'
            }`}
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>

          <img
            src={OFFICIAL_LOGO_IMAGE}
            alt="Capa Rádio Pulse Gospel Chapecó"
            className="hidden sm:block w-11 h-11 rounded-lg object-cover border border-[#8DA4C4]/25 shrink-0"
          />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 font-mono-tabular font-semibold tracking-wider ${
                  isPlaying
                    ? 'text-[#27D5F5]'
                    : connectionState === 'error'
                      ? 'text-rose-400'
                      : 'text-[#E6BD62]'
                }`}
              >
                {isPlaying && <span className="w-1.5 h-1.5 rounded-full bg-[#27D5F5] animate-pulse" />}
                {statusLabel}
              </span>
              <span className="text-[#8DA4C4]/50" aria-hidden="true">
                ·
              </span>
              <span className="text-[#8DA4C4] truncate">
                {errorMessage || (isDemoAudio ? 'Áudio de estúdio local' : 'Rádio Pulse Gospel Chapecó')}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onOpenLivePage('ao-vivo')}
              className="text-left block w-full truncate focus-visible:outline-none group"
            >
              <span className="font-display text-sm sm:text-base font-semibold text-white group-hover:text-[#27D5F5] transition-colors">
                {primaryLine}
              </span>
              <span className="hidden sm:inline text-xs text-[#8DA4C4]">
                {' · '}
                {secondaryLine}
              </span>
            </button>
          </div>
        </div>

        {/* Center: Live Audio Spectrum */}
        <div className="hidden md:flex items-end gap-1 h-6 px-2" aria-hidden="true">
          {[0, 0.2, 0.4, 0.1, 0.35, 0.15, 0.45].map((delay, idx) => (
            <span
              key={idx}
              style={{ animationDelay: `${delay}s` }}
              className={`w-1 rounded-full transition-colors ${
                isPlaying
                  ? 'h-5 bg-[#27D5F5] wave-bar'
                  : 'h-2 bg-[#8DA4C4]/30'
              }`}
            />
          ))}
        </div>

        {/* Right: Volume & Live Page Shortcut */}
        <div className="flex items-center gap-3 shrink-0">
          {connectionState === 'error' && (
            <button
              type="button"
              onClick={reconnect}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#102744] border border-[#8DA4C4]/25 text-xs font-medium text-white hover:border-[#27D5F5] transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reconectar</span>
            </button>
          )}

          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted || volume === 0 ? 'Ativar som' : 'Silenciar som'}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#8DA4C4] hover:text-white hover:bg-[#102744] transition-colors"
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Controle de volume"
              className="w-20 accent-[#27D5F5] cursor-pointer"
            />
          </div>

          <button
            type="button"
            onClick={() => onOpenLivePage('ao-vivo')}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#8DA4C4]/20 text-xs font-medium text-white hover:border-[#27D5F5]/60 hover:bg-[#102744] transition-colors whitespace-nowrap shrink-0"
          >
            <Radio className="w-3.5 h-3.5 text-[#E6BD62]" />
            <span>Estúdio</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
