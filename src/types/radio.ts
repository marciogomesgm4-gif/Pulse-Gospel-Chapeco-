export type WeekdayKey = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom';

export type NavSection =
  | 'inicio'
  | 'ao-vivo'
  | 'programacao'
  | 'pedir-musica'
  | 'oracoes'
  | 'testemunhos'
  | 'noticias'
  | 'anuncie'
  | 'contato'
  | 'privacidade'
  | 'admin';

export interface StationConfig {
  stationName: string;
  slogan: string;
  streamUrl: string;
  currentTrack: string;
  whatsappNumber: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  contactEmail: string;
  city: string;
  aboutText: string;
  updatedAt?: unknown;
}

export interface Program {
  id: string;
  title: string;
  host: string;
  description: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  days: WeekdayKey[];
  imageUrl?: string;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type SongRequestStatus = 'pending' | 'played' | 'archived';

export interface SongRequest {
  id: string;
  listenerName: string;
  city: string;
  songTitle: string;
  artist: string;
  message?: string;
  status: SongRequestStatus;
  createdAt?: unknown;
}

export type CommunityPostType = 'prayer' | 'testimony';
export type ModerationStatus = 'pending' | 'approved' | 'rejected';

export interface CommunityPost {
  id: string;
  type: CommunityPostType;
  authorName: string;
  city: string;
  title: string;
  content: string;
  isSpecialPrayer: boolean;
  status: ModerationStatus;
  prayCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type NewsCategory = 'Evento' | 'Aviso' | 'Comunidade' | 'Programação';

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: NewsCategory;
  eventDate?: string;
  imageUrl?: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type SponsorTier = 'master' | 'apoio';

export interface Sponsor {
  id: string;
  companyName: string;
  description: string;
  logoUrl?: string;
  ctaUrl?: string;
  whatsapp?: string;
  tier: SponsorTier;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ContactSubject = 'Anunciar na Rádio' | 'Atendimento' | 'Igreja Parceira' | 'Outro';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: ContactSubject;
  message: string;
  status: 'unread' | 'read';
  createdAt?: unknown;
}

export interface StationMetrics {
  totalPlays: number;
  whatsappClicks: number;
  scheduleViews: number;
  updatedAt?: unknown;
}

export type StreamConnectionState = 'idle' | 'connecting' | 'playing' | 'paused' | 'reconnecting' | 'error';

export interface SuaRadioTrack {
  id: string;
  title: string;
  artist?: string;
  file_url: string;
  duration: number;
  order_index?: number;
  status?: string;
}

