import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { trackStationMetric } from '../services/radioService';
import type { Program, StationConfig, StreamConnectionState, SuaRadioTrack } from '../types/radio';
import { computeCurrentTrackSlot, parseSuaRadioSlug } from '../utils/radioLogic';

interface SuaRadioFeed {
  server_time?: number;
  transmissao?: boolean;
  live?: { stream_url?: string } | null;
  radio?: { live_stream_url?: string };
  tracks?: SuaRadioTrack[];
  vinhetas?: { title: string; audio_url: string; active?: boolean; a_cada_musicas?: number }[];
}

interface AudioPlayerContextValue {
  connectionState: StreamConnectionState;
  isPlaying: boolean;
  isDemoAudio: boolean;
  nowPlayingTitle: string | null;
  volume: number;
  isMuted: boolean;
  errorMessage: string | null;
  togglePlay: () => void;
  startLive: () => void;
  pauseLive: () => void;
  setVolume: (val: number) => void;
  toggleMute: () => void;
  reconnect: () => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export const AudioPlayerProvider: React.FC<{
  stationConfig: StationConfig;
  currentProgram: Program | null;
  children: React.ReactNode;
}> = ({ stationConfig, currentProgram, children }) => {
  const [connectionState, setConnectionState] = useState<StreamConnectionState>('idle');
  const [nowPlayingTitle, setNowPlayingTitle] = useState<string | null>(null);
  const [volume, setVolumeState] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const reconnectAttemptsRef = useRef<number>(0);
  const userWantsPlayRef = useRef<boolean>(false);

  // SuaRádio playlist state refs for seamless sequential playback
  const playlistRef = useRef<SuaRadioTrack[]>([]);
  const playlistIdxRef = useRef<number>(0);
  const tracksSinceVinhetaRef = useRef<number>(0);
  const vinhetaRef = useRef<{ title: string; audio_url: string; everyN: number } | null>(null);
  const isSuaRadioPlaylistRef = useRef<boolean>(false);
  const cachedFeedRef = useRef<{ slug: string; feed: SuaRadioFeed; fetchedAt: number } | null>(null);

  // Ambient Web Audio API studio fallback when no streamUrl is configured
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const oscNodesRef = useRef<OscillatorNode[]>([]);

  const hasExternalStream = Boolean(stationConfig.streamUrl && stationConfig.streamUrl.trim().length > 0);
  const isPlaying = connectionState === 'playing';

  const getOrCreateAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';
      audio.preload = 'auto';
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const stopDemoAudio = useCallback(() => {
    oscNodesRef.current.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    oscNodesRef.current = [];
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      void audioCtxRef.current.close().catch(() => {});
    }
    audioCtxRef.current = null;
    gainNodeRef.current = null;
  }, []);

  const startDemoAudio = useCallback(
    (vol: number, muted: boolean) => {
      stopDemoAudio();
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) {
          setConnectionState('playing');
          return;
        }
        const ctx = new AudioCtx();
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(muted ? 0 : Math.max(0.001, vol * 0.06), ctx.currentTime);
        masterGain.connect(ctx.destination);

        const freqs = [130.81, 196.0, 246.94, 293.66];
        const oscs = freqs.map((f, idx) => {
          const osc = ctx.createOscillator();
          const voiceGain = ctx.createGain();
          osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.setValueAtTime(f, ctx.currentTime);
          voiceGain.gain.setValueAtTime(0.22 / freqs.length, ctx.currentTime);
          osc.connect(voiceGain);
          voiceGain.connect(masterGain);
          osc.start();
          return osc;
        });

        audioCtxRef.current = ctx;
        gainNodeRef.current = masterGain;
        oscNodesRef.current = oscs;
        setConnectionState('playing');
        setErrorMessage(null);
      } catch {
        setConnectionState('playing');
      }
    },
    [stopDemoAudio],
  );

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimerRef.current !== null) {
      window.clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const playUrlAtOffset = useCallback(
    async (url: string, title: string | null, offsetSeconds: number = 0) => {
      const audio = getOrCreateAudio();
      audio.volume = isMuted ? 0 : volume;
      audio.src = url;
      setNowPlayingTitle(title);

      if (offsetSeconds > 1) {
        const onLoadedMetadata = () => {
          audio.removeEventListener('loadedmetadata', onLoadedMetadata);
          if (Number.isFinite(audio.duration) && offsetSeconds < audio.duration - 2) {
            audio.currentTime = offsetSeconds;
          }
        };
        audio.addEventListener('loadedmetadata', onLoadedMetadata);
      }

      await audio.play();
      reconnectAttemptsRef.current = 0;
      setConnectionState('playing');
      setErrorMessage(null);
    },
    [getOrCreateAudio, isMuted, volume],
  );

  const fetchSuaRadioFeed = useCallback(async (slug: string): Promise<SuaRadioFeed> => {
    const cacheKey = `pulse_suaradio_feed_${slug}`;
    const url = `https://radio-arquivos.suaradio.workers.dev/radio/${encodeURIComponent(slug)}`;

    for (let attempt = 0; attempt < 3; attempt++) {
      if (!userWantsPlayRef.current) {
        throw new Error('Cancelled');
      }
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as SuaRadioFeed;
          if ((data.tracks && data.tracks.length > 0) || (data.transmissao && (data.live?.stream_url || data.radio?.live_stream_url))) {
            cachedFeedRef.current = { slug, feed: data, fetchedAt: Date.now() };
            try {
              localStorage.setItem(
                cacheKey,
                JSON.stringify({
                  tracks: data.tracks ?? [],
                  vinhetas: data.vinhetas ?? [],
                }),
              );
            } catch {
              // Ignore localStorage quota issues
            }
            return data;
          }
        }
      } catch {
        // Retry below on transient network error
      }

      if (attempt < 2) {
        await new Promise((resolve) => window.setTimeout(resolve, 1600));
      }
    }

    if (cachedFeedRef.current && cachedFeedRef.current.slug === slug) {
      return { ...cachedFeedRef.current.feed, server_time: Date.now() };
    }

    try {
      const saved = localStorage.getItem(cacheKey);
      if (saved) {
        const parsed = JSON.parse(saved) as SuaRadioFeed;
        if (parsed.tracks && parsed.tracks.length > 0) {
          return { ...parsed, server_time: Date.now() };
        }
      }
    } catch {
      // Ignore malformed cached JSON
    }

    throw new Error('Feed indisponível');
  }, []);

  const startLive = useCallback(() => {
    userWantsPlayRef.current = true;
    setErrorMessage(null);
    clearReconnectTimer();

    if (!hasExternalStream) {
      isSuaRadioPlaylistRef.current = false;
      setConnectionState('connecting');
      startDemoAudio(volume, isMuted);
      void trackStationMetric('totalPlays');
      return;
    }

    const rawUrl = stationConfig.streamUrl.trim();
    const suaSlug = parseSuaRadioSlug(rawUrl);
    // Ensure audio element exists on user gesture
    getOrCreateAudio();
    setConnectionState('connecting');

    if (!suaSlug) {
      isSuaRadioPlaylistRef.current = false;
      void playUrlAtOffset(rawUrl, stationConfig.currentTrack || null, 0)
        .then(() => trackStationMetric('totalPlays'))
        .catch(() => {
          setConnectionState('error');
          setErrorMessage('Não foi possível conectar ao streaming configurado. Verifique o link HTTPS no painel.');
        });
      return;
    }

    // Resolve SuaRádio live stream or 24h synchronous gospel playlist feed
    void fetchSuaRadioFeed(suaSlug)
      .then(async (feed) => {
        if (!userWantsPlayRef.current) return;

        const liveStream = feed.live?.stream_url || feed.radio?.live_stream_url;
        if (feed.transmissao && liveStream) {
          isSuaRadioPlaylistRef.current = false;
          await playUrlAtOffset(liveStream, 'Transmissão Ao Vivo · Estúdio', 0);
          void trackStationMetric('totalPlays');
          return;
        }

        const tracks = (feed.tracks ?? [])
          .filter((t) => Boolean(t.file_url) && (!t.status || t.status === 'approved'))
          .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));

        if (tracks.length === 0) {
          throw new Error('Sem faixas disponíveis');
        }

        playlistRef.current = tracks;
        isSuaRadioPlaylistRef.current = true;
        tracksSinceVinhetaRef.current = 0;

        const activeVinheta = (feed.vinhetas ?? []).find((v) => v.active && v.audio_url);
        vinhetaRef.current = activeVinheta
          ? {
              title: activeVinheta.title,
              audio_url: activeVinheta.audio_url,
              everyN: activeVinheta.a_cada_musicas && activeVinheta.a_cada_musicas > 0 ? activeVinheta.a_cada_musicas : 5,
            }
          : null;

        const slot = computeCurrentTrackSlot(tracks, feed.server_time ?? Date.now());
        if (!slot) throw new Error('Slot indisponível');

        playlistIdxRef.current = slot.index;
        await playUrlAtOffset(slot.track.file_url, slot.track.title, slot.offsetSeconds);
        void trackStationMetric('totalPlays');
      })
      .catch((err) => {
        if (!userWantsPlayRef.current) return;
        setConnectionState('error');
        const msg =
          err instanceof Error && err.name === 'NotAllowedError'
            ? 'Clique novamente em Ouvir ao Vivo para liberar o áudio no navegador.'
            : 'Não foi possível conectar à Rádio Pulse Gospel agora. Clique em Reconectar.';
        setErrorMessage(msg);
      });
  }, [
    clearReconnectTimer,
    fetchSuaRadioFeed,
    getOrCreateAudio,
    hasExternalStream,
    isMuted,
    playUrlAtOffset,
    startDemoAudio,
    stationConfig.currentTrack,
    stationConfig.streamUrl,
    volume,
  ]);

  const pauseLive = useCallback(() => {
    userWantsPlayRef.current = false;
    clearReconnectTimer();
    stopDemoAudio();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }
    setConnectionState('paused');
    setErrorMessage(null);
  }, [clearReconnectTimer, stopDemoAudio]);

  const togglePlay = useCallback(() => {
    if (connectionState === 'playing' || connectionState === 'connecting' || connectionState === 'reconnecting') {
      pauseLive();
    } else {
      startLive();
    }
  }, [connectionState, pauseLive, startLive]);

  const reconnect = useCallback(() => {
    reconnectAttemptsRef.current = 0;
    startLive();
  }, [startLive]);

  const setVolume = useCallback(
    (val: number) => {
      const clamped = Math.max(0, Math.min(1, val));
      setVolumeState(clamped);
      if (clamped > 0 && isMuted) {
        setIsMuted(false);
      }
      if (audioRef.current) {
        audioRef.current.volume = clamped;
      }
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(
          clamped * 0.06,
          audioCtxRef.current.currentTime,
          0.05,
        );
      }
    },
    [isMuted],
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const nextMuted = !prev;
      if (audioRef.current) {
        audioRef.current.volume = nextMuted ? 0 : volume;
      }
      if (gainNodeRef.current && audioCtxRef.current) {
        gainNodeRef.current.gain.setTargetAtTime(
          nextMuted ? 0 : volume * 0.06,
          audioCtxRef.current.currentTime,
          0.05,
        );
      }
      return nextMuted;
    });
  }, [volume]);

  // Automatic stream recovery, track progression, and online listener
  useEffect(() => {
    if (!hasExternalStream) return;
    const audio = getOrCreateAudio();

    const handleEnded = () => {
      if (!userWantsPlayRef.current || !isSuaRadioPlaylistRef.current) return;
      const tracks = playlistRef.current;
      if (tracks.length === 0) return;

      tracksSinceVinhetaRef.current += 1;
      const vinheta = vinhetaRef.current;
      if (vinheta && tracksSinceVinhetaRef.current >= vinheta.everyN) {
        tracksSinceVinhetaRef.current = 0;
        void playUrlAtOffset(vinheta.audio_url, `Rádio Pulse Gospel · ${vinheta.title}`, 0);
        return;
      }

      const nextIdx = (playlistIdxRef.current + 1) % tracks.length;
      playlistIdxRef.current = nextIdx;
      const nextTrack = tracks[nextIdx];
      void playUrlAtOffset(nextTrack.file_url, nextTrack.title, 0);
    };

    const handleStall = () => {
      if (!userWantsPlayRef.current) return;
      if (reconnectAttemptsRef.current >= 4) {
        setConnectionState('error');
        setErrorMessage('Conexão instável com o servidor de áudio. Clique em Reconectar.');
        return;
      }
      setConnectionState('reconnecting');
      const delay = Math.min(8000, 1500 * (reconnectAttemptsRef.current + 1));
      reconnectAttemptsRef.current += 1;
      clearReconnectTimer();
      reconnectTimerRef.current = window.setTimeout(() => {
        if (userWantsPlayRef.current) {
          startLive();
        }
      }, delay);
    };

    const handlePlaying = () => {
      reconnectAttemptsRef.current = 0;
      setConnectionState('playing');
      setErrorMessage(null);
    };

    const handleOnline = () => {
      if (userWantsPlayRef.current && connectionState !== 'playing') {
        startLive();
      }
    };

    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleStall);
    audio.addEventListener('playing', handlePlaying);
    window.addEventListener('online', handleOnline);

    return () => {
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleStall);
      audio.removeEventListener('playing', handlePlaying);
      window.removeEventListener('online', handleOnline);
    };
  }, [clearReconnectTimer, connectionState, getOrCreateAudio, hasExternalStream, playUrlAtOffset, startLive]);

  // Background playback Media Session API integration
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: nowPlayingTitle || currentProgram?.title || stationConfig.currentTrack || 'Transmissão ao Vivo',
      artist: currentProgram ? `${currentProgram.host} · Rádio Pulse Gospel` : stationConfig.stationName,
      album: 'Chapecó · Santa Catarina',
      artwork: [
        {
          src: '/assets/aistudio/1796889198430_fd360e6c.jpg',
          sizes: '1024x1024',
          type: 'image/jpeg',
        },
      ],
    });
    navigator.mediaSession.setActionHandler('play', () => startLive());
    navigator.mediaSession.setActionHandler('pause', () => pauseLive());
  }, [currentProgram, nowPlayingTitle, pauseLive, startLive, stationConfig.currentTrack, stationConfig.stationName]);

  useEffect(() => {
    return () => {
      clearReconnectTimer();
      stopDemoAudio();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, [clearReconnectTimer, stopDemoAudio]);

  return (
    <AudioPlayerContext.Provider
      value={{
        connectionState,
        isPlaying,
        isDemoAudio: !hasExternalStream,
        nowPlayingTitle,
        volume,
        isMuted,
        errorMessage,
        togglePlay,
        startLive,
        pauseLive,
        setVolume,
        toggleMute,
        reconnect,
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
};

export function useAudioPlayer(): AudioPlayerContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer must be used within AudioPlayerProvider');
  }
  return ctx;
}
