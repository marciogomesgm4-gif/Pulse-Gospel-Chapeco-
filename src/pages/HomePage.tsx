import React from 'react';
import { ArrowRight, ExternalLink, Headphones, HeartHandshake, MessageCircle, Music, Pause, Play, Radio } from 'lucide-react';
import { MediaFrame } from '../components/MediaFrame';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { BRAND_EMBLEM_IMAGE, HERO_STUDIO_IMAGE } from '../data/seedData';
import { trackStationMetric } from '../services/radioService';
import type { NavSection, NewsItem, Program, Sponsor, StationConfig } from '../types/radio';
import { formatWhatsAppUrl, getCurrentWeekdayKey, getProgramsForDay, WEEKDAYS } from '../utils/radioLogic';

interface HomePageProps {
  stationConfig: StationConfig;
  programs: Program[];
  currentProgram: Program | null;
  nextProgram: Program | null;
  news: NewsItem[];
  sponsors: Sponsor[];
  onNavigate: (section: NavSection) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  stationConfig,
  programs,
  currentProgram,
  nextProgram,
  news,
  sponsors,
  onNavigate,
}) => {
  const { isPlaying, togglePlay, connectionState, nowPlayingTitle } = useAudioPlayer();
  const todayKey = getCurrentWeekdayKey();
  const todayLabel = WEEKDAYS.find((d) => d.key === todayKey)?.label ?? 'Hoje';
  const todayPrograms = getProgramsForDay(programs, todayKey).slice(0, 4);
  const whatsappUrl = formatWhatsAppUrl(
    stationConfig.whatsappNumber,
    'Olá, Rádio Pulse Gospel Chapecó! Quero participar da programação.',
  );

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="pt-10 sm:pt-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Hero Copy */}
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6 py-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#E6BD62]">
                <span>{stationConfig.city}</span>
                <span aria-hidden="true" className="text-[#8DA4C4]/50">
                  ·
                </span>
                <span>Transmissão ao vivo 24 horas</span>
                <span aria-hidden="true" className="text-[#8DA4C4]/50">
                  ·
                </span>
                <span className={isPlaying ? 'text-[#27D5F5] font-semibold' : 'text-[#8DA4C4]'}>
                  {isPlaying ? 'AO VIVO NO AR' : 'NO AR AGORA'}
                </span>
              </div>

              <h1
                className="font-display font-extrabold text-white tracking-tight leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)', textWrap: 'balance' }}
              >
                O som da fé que move você
              </h1>

              <p className="text-base sm:text-lg text-[#8DA4C4] leading-relaxed max-w-[60ch]">
                {stationConfig.slogan} Música gospel, a Palavra de Deus, oração e esperança conectando Chapecó e todo o Brasil.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={togglePlay}
                  className={`inline-flex items-center gap-3 px-7 py-4 rounded-xl font-display font-bold text-base transition-all active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#27D5F5] ${
                    isPlaying
                      ? 'bg-[#E6BD62] text-[#08152B] hover:bg-[#efd084]'
                      : 'bg-[#27D5F5] text-[#08152B] hover:bg-[#5ce0f8]'
                  }`}
                >
                  {isPlaying ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 fill-current" />
                  )}
                  <span>
                    {isPlaying
                      ? 'OUVINDO AO VIVO'
                      : connectionState === 'connecting'
                        ? 'CONECTANDO...'
                        : 'OUVIR AO VIVO'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('pedir-musica')}
                  className="inline-flex items-center gap-2 px-5 py-4 rounded-xl border border-[#8DA4C4]/25 text-sm font-semibold text-white hover:border-[#27D5F5]/60 hover:bg-[#102744] transition-colors"
                >
                  <Music className="w-4 h-4 text-[#E6BD62]" />
                  <span>Pedir música</span>
                </button>
              </div>
            </div>

            {/* Hero Official Site Cover */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <div className="rounded-2xl overflow-hidden border border-[#8DA4C4]/20 bg-[#071122] flex flex-col max-w-[440px] w-full mx-auto">
                <MediaFrame
                  src={HERO_STUDIO_IMAGE}
                  alt="Capa oficial da Rádio Pulse Gospel Chapecó"
                  title={stationConfig.stationName}
                  className="w-full aspect-square bg-[#071122]"
                  imgClassName="object-contain"
                />
                <div className="px-5 py-4 bg-[#102744]/85 border-t border-[#8DA4C4]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                  <div className="min-w-0">
                    <p className="text-xs text-[#27D5F5] font-medium">
                      {isPlaying ? 'Transmitindo agora' : 'Capa Oficial · Chapecó'}
                    </p>
                    <p className="font-display text-base font-bold text-white truncate">
                      {currentProgram?.title || stationConfig.stationName}
                    </p>
                    <p className="text-xs text-[#8DA4C4] truncate">
                      {nowPlayingTitle || currentProgram?.host || stationConfig.currentTrack}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('ao-vivo')}
                    className="self-start sm:self-auto shrink-0 px-3.5 py-2 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-xs font-semibold text-white hover:border-[#27D5F5] transition-colors whitespace-nowrap"
                  >
                    Abrir player
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Live Broadcast Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-[#102744]/60 border border-[#8DA4C4]/15 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#8DA4C4]/15">
            <div className="p-5 space-y-1">
              <p className="text-xs text-[#8DA4C4]">No ar agora</p>
              <p className="font-display text-base font-bold text-white truncate">
                {currentProgram?.title || 'Programação 24h'}
              </p>
            </div>
            <div className="p-5 space-y-1">
              <p className="text-xs text-[#8DA4C4]">Faixa de horário</p>
              <p className="font-mono-tabular text-base font-semibold text-[#27D5F5]">
                {currentProgram ? `${currentProgram.startTime} – ${currentProgram.endTime}` : '00:00 – 23:59'}
              </p>
            </div>
            <div className="p-5 space-y-1">
              <p className="text-xs text-[#8DA4C4]">Apresentação</p>
              <p className="text-base font-medium text-white truncate">
                {currentProgram?.host || 'Equipe Pulse Gospel'}
              </p>
            </div>
            <div className="p-5 space-y-1">
              <p className="text-xs text-[#8DA4C4]">Próximo programa</p>
              <p className="text-base font-medium text-[#E6BD62] truncate">
                {nextProgram ? `${nextProgram.startTime} · ${nextProgram.title}` : 'Programação contínua'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Today's Schedule Preview */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#8DA4C4]/15 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#27D5F5]">Grade do dia · {todayLabel}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Programação de Hoje
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('programacao')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#E6BD62] hover:text-[#efd084] transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <span>Ver grade completa</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {todayPrograms.map((program) => {
            const isCurrent = currentProgram?.id === program.id;
            return (
              <article
                key={program.id}
                className={`flex flex-col sm:flex-row gap-5 p-5 rounded-xl border transition-colors ${
                  isCurrent
                    ? 'bg-[#102744] border-[#27D5F5]/50'
                    : 'bg-[#102744]/55 border-[#8DA4C4]/15 hover:border-[#8DA4C4]/35'
                }`}
              >
                <MediaFrame
                  src={program.imageUrl}
                  alt={program.title}
                  title={program.title}
                  className="w-full sm:w-36 h-40 sm:h-32 rounded-lg shrink-0"
                />
                <div className="flex flex-col justify-between min-w-0 flex-1 space-y-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono-tabular font-semibold text-[#27D5F5]">
                        {program.startTime} – {program.endTime}
                      </span>
                      <span aria-hidden="true" className="text-[#8DA4C4]/50">
                        ·
                      </span>
                      <span className="text-[#8DA4C4] truncate">{program.host}</span>
                      {isCurrent && (
                        <>
                          <span aria-hidden="true" className="text-[#8DA4C4]/50">
                            ·
                          </span>
                          <span className="text-[#E6BD62] font-semibold">No ar</span>
                        </>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">{program.title}</h3>
                    <p className="text-sm text-[#8DA4C4] line-clamp-2 leading-relaxed">
                      {program.description}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Station Presentation & Community Actions */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-[#102744]/50 border border-[#8DA4C4]/15 rounded-2xl p-6 sm:p-10">
          <div className="lg:col-span-4 flex justify-center">
            <MediaFrame
              src={BRAND_EMBLEM_IMAGE}
              alt="Logo oficial Rádio Pulse Gospel Chapecó"
              title="Pulse Gospel"
              className="w-56 h-56 sm:w-64 sm:h-64 rounded-2xl border border-[#E6BD62]/25 bg-[#071122]"
              imgClassName="object-contain"
            />
          </div>
          <div className="lg:col-span-8 space-y-5">
            <p className="text-xs font-medium text-[#E6BD62]">Nossa missão em Chapecó e no Brasil</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Fé, adoração e comunhão em um só lugar
            </h2>
            <p className="text-base text-[#8DA4C4] leading-relaxed">{stationConfig.aboutText}</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('oracoes')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm font-semibold text-white hover:border-[#27D5F5]/60 transition-colors"
              >
                <HeartHandshake className="w-4 h-4 text-[#27D5F5]" />
                <span>Enviar pedido de oração</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('testemunhos')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm font-semibold text-white hover:border-[#E6BD62]/60 transition-colors"
              >
                <Headphones className="w-4 h-4 text-[#E6BD62]" />
                <span>Compartilhar testemunho</span>
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => void trackStationMetric('whatsappClicks')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#16A34A] text-sm font-semibold text-white hover:bg-[#15803d] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Falar no WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights & News */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#8DA4C4]/15 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#27D5F5]">Comunidade e Agenda</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Destaques e Notícias
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('noticias')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#E6BD62] hover:text-[#efd084] transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <span>Todas as notícias</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {news.slice(0, 3).map((item, idx) => (
            <article
              key={item.id}
              className={`bg-[#102744]/55 border border-[#8DA4C4]/15 rounded-xl overflow-hidden flex flex-col justify-between ${
                idx === 0 ? 'lg:col-span-6' : 'lg:col-span-3'
              }`}
            >
              <div>
                <MediaFrame
                  src={item.imageUrl}
                  alt={item.title}
                  title={item.title}
                  className={idx === 0 ? 'h-56 w-full' : 'h-44 w-full'}
                />
                <div className="p-5 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#8DA4C4]">
                    <span className="text-[#E6BD62] font-medium">{item.category}</span>
                    {item.eventDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{item.eventDate}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#8DA4C4] leading-relaxed line-clamp-3">
                    {item.summary}
                  </p>
                </div>
              </div>
              <div className="px-5 pb-5">
                <button
                  type="button"
                  onClick={() => onNavigate('noticias')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#27D5F5] hover:text-white transition-colors"
                >
                  <span>Ler comunicado</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Sponsors Preview */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#8DA4C4]/15 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#E6BD62]">Apoio Cultural e Comercial</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Patrocinadores e Parceiros
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('anuncie')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#27D5F5] hover:text-white transition-colors whitespace-nowrap self-start sm:self-auto"
          >
            <span>Anuncie conosco</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sponsors.slice(0, 3).map((sponsor) => {
            const targetUrl = sponsor.whatsapp
              ? formatWhatsAppUrl(
                  sponsor.whatsapp,
                  `Olá ${sponsor.companyName}! Vi sua marca na Rádio Pulse Gospel Chapecó.`,
                )
              : sponsor.ctaUrl;
            return (
              <div
                key={sponsor.id}
                className="bg-[#102744]/55 border border-[#8DA4C4]/15 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-[#E6BD62]">
                      {sponsor.tier === 'master' ? 'Patrocinador Master' : 'Apoio Cultural'}
                    </span>
                    <Radio className="w-4 h-4 text-[#27D5F5]/70" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{sponsor.companyName}</h3>
                  <p className="text-sm text-[#8DA4C4] leading-relaxed">{sponsor.description}</p>
                </div>
                {targetUrl && (
                  <a
                    href={targetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#27D5F5] hover:text-white transition-colors"
                  >
                    <span>Falar com o parceiro</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
