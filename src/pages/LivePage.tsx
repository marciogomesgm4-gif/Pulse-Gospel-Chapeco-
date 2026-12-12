import React from 'react';
import { MessageCircle, Music, Pause, Play, RefreshCw, Share2, Volume2, VolumeX } from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { STUDIO_BANNER_IMAGE } from '../data/seedData';
import { MediaFrame } from '../components/MediaFrame';
import { trackStationMetric } from '../services/radioService';
import type { NavSection, Program, StationConfig } from '../types/radio';
import { formatWhatsAppUrl } from '../utils/radioLogic';

interface LivePageProps {
  stationConfig: StationConfig;
  currentProgram: Program | null;
  nextProgram: Program | null;
  onNavigate: (section: NavSection) => void;
}

export const LivePage: React.FC<LivePageProps> = ({
  stationConfig,
  currentProgram,
  nextProgram,
  onNavigate,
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

  const [copied, setCopied] = React.useState(false);

  const handleShare = () => {
    const shareText = `Estou ouvindo a ${stationConfig.stationName} ao vivo! ${window.location.href}`;
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(shareText).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2500);
      });
    }
  };

  const whatsappUrl = formatWhatsAppUrl(
    stationConfig.whatsappNumber,
    `Olá! Estou ouvindo o programa ${currentProgram?.title || 'ao vivo'} na Rádio Pulse Gospel Chapecó!`,
  );

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10 pb-24">
      <div className="space-y-2 border-b border-[#8DA4C4]/15 pb-6">
        <p className="text-xs font-medium text-[#27D5F5]">Estúdio Digital 24 Horas</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Ouça ao Vivo
        </h1>
        <p className="text-base text-[#8DA4C4] max-w-2xl">
          Transmissão contínua com reprodução em segundo plano e recuperação automática de sinal.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-[#102744]/80 border border-[#8DA4C4]/20 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs font-mono-tabular">
              <span
                className={`inline-flex items-center gap-1.5 font-semibold ${
                  isPlaying ? 'text-[#27D5F5]' : 'text-[#E6BD62]'
                }`}
              >
                {isPlaying && <span className="w-2 h-2 rounded-full bg-[#27D5F5] animate-pulse" />}
                {connectionState === 'playing'
                  ? 'TRANSMISSÃO AO VIVO'
                  : connectionState === 'connecting'
                    ? 'CONECTANDO AO SERVIDOR'
                    : connectionState === 'reconnecting'
                      ? 'RESTABELECENDO CONEXÃO'
                      : connectionState === 'error'
                        ? 'FALHA NA CONEXÃO'
                        : 'PRONTO PARA OUVIR'}
              </span>
              <span className="text-[#8DA4C4]/40">·</span>
              <span className="text-[#8DA4C4]">
                {isDemoAudio ? 'Áudio de Demonstração do Estúdio' : 'Streaming Oficial 24h'}
              </span>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#8DA4C4]/20 text-xs font-medium text-[#8DA4C4] hover:text-white hover:border-[#27D5F5]/50 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copied ? 'Link copiado!' : 'Compartilhar'}</span>
            </button>
          </div>

          {/* Center Controls & Spectrum */}
          <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pausar transmissão ao vivo' : 'Iniciar transmissão ao vivo'}
              className={`w-24 h-24 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#27D5F5] ${
                isPlaying
                  ? 'bg-[#E6BD62] text-[#08152B] hover:bg-[#efd084]'
                  : 'bg-[#27D5F5] text-[#08152B] hover:bg-[#5ce0f8]'
              }`}
            >
              {isPlaying ? (
                <Pause className="w-10 h-10" />
              ) : (
                <Play className="w-10 h-10 fill-current ml-1" />
              )}
            </button>

            <div className="space-y-2 text-center sm:text-left min-w-0 flex-1">
              <p className="text-xs font-medium text-[#E6BD62]">
                {currentProgram ? `Programa Atual · ${currentProgram.startTime}–${currentProgram.endTime}` : 'No ar 24 horas'}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white break-words">
                {nowPlayingTitle || currentProgram?.title || stationConfig.stationName}
              </h2>
              <p className="text-sm text-[#8DA4C4]">
                {currentProgram
                  ? `${currentProgram.title} · Apresentação: ${currentProgram.host}`
                  : stationConfig.currentTrack}
              </p>
              <div className="flex items-end justify-center sm:justify-start gap-1.5 h-8 pt-2" aria-hidden="true">
                {[0, 0.12, 0.25, 0.08, 0.35, 0.18, 0.42, 0.15, 0.3, 0.05, 0.22, 0.38].map(
                  (delay, idx) => (
                    <span
                      key={idx}
                      style={{ animationDelay: `${delay}s` }}
                      className={`w-1.5 rounded-full ${
                        isPlaying ? 'h-7 bg-[#27D5F5] wave-bar' : 'h-2 bg-[#8DA4C4]/30'
                      }`}
                    />
                  ),
                )}
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-rose-950/50 border border-rose-500/30 text-sm text-rose-200">
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={reconnect}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/40 text-xs font-semibold text-white hover:bg-rose-500/30"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Tentar novamente</span>
              </button>
            </div>
          )}

          {/* Volume & Quick Actions */}
          <div className="pt-5 border-t border-[#8DA4C4]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Ativar áudio' : 'Silenciar áudio'}
                className="w-10 h-10 rounded-lg bg-[#08152B] border border-[#8DA4C4]/20 flex items-center justify-center text-white hover:border-[#27D5F5]"
              >
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  aria-label="Volume do player ao vivo"
                  className="w-36 accent-[#27D5F5] cursor-pointer"
                />
                <span className="font-mono-tabular text-xs text-[#8DA4C4] w-9">
                  {Math.round((isMuted ? 0 : volume) * 100)}%
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('pedir-musica')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-xs font-semibold text-white hover:border-[#27D5F5]"
              >
                <Music className="w-4 h-4 text-[#E6BD62]" />
                <span>Pedir música</span>
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void trackStationMetric('whatsappClicks')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] text-xs font-semibold text-white hover:bg-[#15803d]"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Participar no WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right: Program Card + Next Up */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="bg-[#102744]/60 border border-[#8DA4C4]/15 rounded-2xl overflow-hidden flex-1 flex flex-col">
            <MediaFrame
              src={currentProgram?.imageUrl || STUDIO_BANNER_IMAGE}
              alt={currentProgram?.title || stationConfig.stationName}
              title={currentProgram?.title || stationConfig.stationName}
              className="h-52 w-full"
            />
            <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#27D5F5]">Sobre este programa</p>
                <h3 className="font-display text-xl font-bold text-white">
                  {currentProgram?.title || 'Programação Contínua'}
                </h3>
                <p className="text-sm text-[#8DA4C4] leading-relaxed">
                  {currentProgram?.description || stationConfig.aboutText}
                </p>
              </div>
              {nextProgram && (
                <div className="pt-4 border-t border-[#8DA4C4]/15 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#8DA4C4]">A seguir na grade</p>
                    <p className="font-display text-sm font-bold text-[#E6BD62] truncate">
                      {nextProgram.title}
                    </p>
                  </div>
                  <span className="font-mono-tabular text-xs font-semibold text-white shrink-0">
                    {nextProgram.startTime}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
