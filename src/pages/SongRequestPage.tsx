import React, { useState } from 'react';
import { CheckCircle2, MessageCircle, Music } from 'lucide-react';
import { submitSongRequest, trackStationMetric } from '../services/radioService';
import type { StationConfig } from '../types/radio';
import { formatWhatsAppUrl, validateSongRequestInput } from '../utils/radioLogic';

interface SongRequestPageProps {
  stationConfig: StationConfig;
}

export const SongRequestPage: React.FC<SongRequestPageProps> = ({ stationConfig }) => {
  const [listenerName, setListenerName] = useState('');
  const [city, setCity] = useState('');
  const [songTitle, setSongTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedSong, setSubmittedSong] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validation = validateSongRequestInput({
      listenerName,
      city,
      songTitle,
      artist,
      message,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await submitSongRequest({ listenerName, city, songTitle, artist, message });
      setSubmittedSong(`${songTitle} — ${artist}`);
      setListenerName('');
      setCity('');
      setSongTitle('');
      setArtist('');
      setMessage('');
    } catch {
      setSubmitError('Não foi possível enviar seu pedido agora. Tente novamente em instantes.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = formatWhatsAppUrl(
    stationConfig.whatsappNumber,
    'Olá, Rádio Pulse Gospel! Gostaria de pedir um louvor na programação ao vivo.',
  );

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10 pb-24">
      <div className="space-y-2 border-b border-[#8DA4C4]/15 pb-6">
        <p className="text-xs font-medium text-[#27D5F5]">Participação do Ouvinte</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
          Pedir Música
        </h1>
        <p className="text-base text-[#8DA4C4] max-w-2xl">
          Escolha o louvor que edifica o seu dia e envie seu recado diretamente para o estúdio da Rádio Pulse Gospel Chapecó.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-[#102744]/60 border border-[#8DA4C4]/20 rounded-2xl p-6 sm:p-8">
          {submittedSong ? (
            <div className="space-y-4 py-4">
              <div className="inline-flex items-center gap-2.5 text-[#27D5F5] font-display font-bold text-lg">
                <CheckCircle2 className="w-6 h-6" />
                <span>Pedido recebido no estúdio!</span>
              </div>
              <p className="text-sm text-[#8DA4C4] leading-relaxed">
                Seu pedido para <strong className="text-white">{submittedSong}</strong> foi encaminhado para nossa equipe de locução. Fique sintonizado na programação ao vivo.
              </p>
              <button
                type="button"
                onClick={() => setSubmittedSong(null)}
                className="px-5 py-2.5 rounded-lg bg-[#27D5F5] text-[#08152B] font-semibold text-sm hover:bg-[#5ce0f8] transition-colors"
              >
                Fazer outro pedido
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="req-name" className="block text-xs font-medium text-[#8DA4C4]">
                    Seu nome *
                  </label>
                  <input
                    id="req-name"
                    type="text"
                    value={listenerName}
                    onChange={(e) => setListenerName(e.target.value)}
                    placeholder="Ex: Maria Clara"
                    className="w-full px-4 py-3 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                  />
                  {errors.listenerName && (
                    <p className="text-xs text-rose-400">{errors.listenerName}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="req-city" className="block text-xs font-medium text-[#8DA4C4]">
                    Cidade / Estado *
                  </label>
                  <input
                    id="req-city"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex: Chapecó - SC"
                    className="w-full px-4 py-3 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                  />
                  {errors.city && <p className="text-xs text-rose-400">{errors.city}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="req-song" className="block text-xs font-medium text-[#8DA4C4]">
                    Nome da música *
                  </label>
                  <input
                    id="req-song"
                    type="text"
                    value={songTitle}
                    onChange={(e) => setSongTitle(e.target.value)}
                    placeholder="Ex: Bondade de Deus"
                    className="w-full px-4 py-3 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                  />
                  {errors.songTitle && (
                    <p className="text-xs text-rose-400">{errors.songTitle}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="req-artist" className="block text-xs font-medium text-[#8DA4C4]">
                    Cantor ou ministério *
                  </label>
                  <input
                    id="req-artist"
                    type="text"
                    value={artist}
                    onChange={(e) => setArtist(e.target.value)}
                    placeholder="Ex: Isaías Saad"
                    className="w-full px-4 py-3 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                  />
                  {errors.artist && <p className="text-xs text-rose-400">{errors.artist}</p>}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="req-message" className="block text-xs font-medium text-[#8DA4C4]">
                  Recado ou dedicatória (opcional)
                </label>
                <textarea
                  id="req-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ofereça este louvor para sua família, igreja ou amigos..."
                  className="w-full px-4 py-3 rounded-lg bg-[#08152B] border border-[#8DA4C4]/25 text-sm text-white focus:border-[#27D5F5] focus:outline-none"
                />
                {errors.message && <p className="text-xs text-rose-400">{errors.message}</p>}
              </div>

              {submitError && <p className="text-xs text-rose-400">{submitError}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#27D5F5] text-[#08152B] font-display font-bold text-sm hover:bg-[#5ce0f8] disabled:opacity-60 transition-colors"
              >
                <Music className="w-4 h-4" />
                <span>{submitting ? 'Enviando pedido...' : 'Enviar pedido musical'}</span>
              </button>
            </form>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-[#102744]/50 border border-[#8DA4C4]/15 rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Prefere pedir pelo WhatsApp?
            </h2>
            <p className="text-sm text-[#8DA4C4] leading-relaxed">
              Você também pode enviar uma mensagem de texto ou áudio diretamente para o estúdio durante a programação ao vivo.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => void trackStationMetric('whatsappClicks')}
              className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg bg-[#16A34A] text-white font-semibold text-sm hover:bg-[#15803d] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Pedir via WhatsApp</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
};
