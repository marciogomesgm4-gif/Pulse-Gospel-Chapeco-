import type { Program, SuaRadioTrack, WeekdayKey } from '../types/radio';

export function parseSuaRadioSlug(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'ouvir.suaradio.workers.dev' ||
      host === 'radio-arquivos.suaradio.workers.dev' ||
      host === 'sua-radio.base44.app'
    ) {
      const parts = parsed.pathname.split('/').filter(Boolean);
      const radioIdx = parts.indexOf('radio');
      if (radioIdx >= 0 && parts[radioIdx + 1]) {
        return parts[radioIdx + 1];
      }
      if (parts.length === 1 && parts[0]) {
        return parts[0];
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function computeCurrentTrackSlot(
  tracks: SuaRadioTrack[],
  nowMs: number = Date.now(),
): { track: SuaRadioTrack; offsetSeconds: number; index: number } | null {
  const validTracks = tracks.filter(
    (t) => Boolean(t.file_url) && (!t.status || t.status === 'approved'),
  );
  if (validTracks.length === 0) return null;

  const sorted = [...validTracks].sort(
    (a, b) => (a.order_index ?? 0) - (b.order_index ?? 0),
  );
  const durations = sorted.map((t) => (t.duration && t.duration > 0 ? Math.floor(t.duration) : 210));
  const totalCycleSeconds = durations.reduce((acc, d) => acc + d, 0);
  if (totalCycleSeconds <= 0) return null;

  const nowSeconds = Math.floor(nowMs / 1000);
  let pos = ((nowSeconds % totalCycleSeconds) + totalCycleSeconds) % totalCycleSeconds;

  for (let i = 0; i < sorted.length; i += 1) {
    const dur = durations[i];
    if (pos < dur) {
      return { track: sorted[i], offsetSeconds: pos, index: i };
    }
    pos -= dur;
  }

  return { track: sorted[0], offsetSeconds: 0, index: 0 };
}

export const WEEKDAYS: { key: WeekdayKey; short: string; label: string }[] = [
  { key: 'seg', short: 'Seg', label: 'Segunda-feira' },
  { key: 'ter', short: 'Ter', label: 'Terça-feira' },
  { key: 'qua', short: 'Qua', label: 'Quarta-feira' },
  { key: 'qui', short: 'Qui', label: 'Quinta-feira' },
  { key: 'sex', short: 'Sex', label: 'Sexta-feira' },
  { key: 'sab', short: 'Sáb', label: 'Sábado' },
  { key: 'dom', short: 'Dom', label: 'Domingo' },
];

const JS_DAY_TO_KEY: WeekdayKey[] = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

export function getCurrentWeekdayKey(date: Date = new Date()): WeekdayKey {
  return JS_DAY_TO_KEY[date.getDay()];
}

export function timeToMinutes(hhmm: string): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return -1;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function isProgramAirNow(program: Program, dayKey: WeekdayKey, currentMinutes: number): boolean {
  if (!program.isActive || !program.days.includes(dayKey)) return false;
  const start = timeToMinutes(program.startTime);
  const end = timeToMinutes(program.endTime);
  if (start < 0 || end < 0) return false;
  if (end > start) {
    return currentMinutes >= start && currentMinutes < end;
  }
  // Overnight wraparound (e.g., 22:00 - 02:00)
  return currentMinutes >= start || currentMinutes < end;
}

export function getProgramsForDay(programs: Program[], dayKey: WeekdayKey): Program[] {
  return programs
    .filter((p) => p.isActive && p.days.includes(dayKey))
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));
}

export function findCurrentAndNextProgram(
  programs: Program[],
  now: Date = new Date(),
): { current: Program | null; next: Program | null } {
  const dayKey = getCurrentWeekdayKey(now);
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const dayPrograms = getProgramsForDay(programs, dayKey);

  const current = dayPrograms.find((p) => isProgramAirNow(p, dayKey, currentMinutes)) ?? null;

  const upcomingToday = dayPrograms.filter((p) => {
    const start = timeToMinutes(p.startTime);
    return start > currentMinutes && p.id !== current?.id;
  });

  if (upcomingToday.length > 0) {
    return { current, next: upcomingToday[0] };
  }

  // Fallback to first program of the next day that has shows
  const startIdx = WEEKDAYS.findIndex((d) => d.key === dayKey);
  for (let offset = 1; offset <= 7; offset += 1) {
    const nextDay = WEEKDAYS[(startIdx + offset) % 7].key;
    const nextDayPrograms = getProgramsForDay(programs, nextDay);
    if (nextDayPrograms.length > 0) {
      return { current, next: nextDayPrograms[0] };
    }
  }

  return { current, next: null };
}

export function formatWhatsAppUrl(phone: string, message?: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.startsWith('55') || digits.length > 11 ? digits : `55${digits}`;
  const base = `https://wa.me/${normalized}`;
  if (!message || !message.trim()) return base;
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function isValidStreamUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true; // Empty string allowed (uses studio demo mode)
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateSongRequestInput(input: {
  listenerName: string;
  city: string;
  songTitle: string;
  artist: string;
  message?: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.listenerName.trim().length < 2 || input.listenerName.trim().length > 80) {
    errors.listenerName = 'Informe seu nome (mínimo 2 caracteres).';
  }
  if (input.city.trim().length < 2 || input.city.trim().length > 80) {
    errors.city = 'Informe sua cidade.';
  }
  if (input.songTitle.trim().length < 1 || input.songTitle.trim().length > 120) {
    errors.songTitle = 'Informe o nome da música ou louvor.';
  }
  if (input.artist.trim().length < 1 || input.artist.trim().length > 120) {
    errors.artist = 'Informe o cantor ou ministério.';
  }
  if ((input.message ?? '').trim().length > 300) {
    errors.message = 'A mensagem deve ter no máximo 300 caracteres.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateCommunityPostInput(input: {
  authorName: string;
  city: string;
  title: string;
  content: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.authorName.trim().length < 2 || input.authorName.trim().length > 80) {
    errors.authorName = 'Informe seu nome (mínimo 2 caracteres).';
  }
  if (input.city.trim().length < 2 || input.city.trim().length > 80) {
    errors.city = 'Informe sua cidade.';
  }
  if (input.title.trim().length < 3 || input.title.trim().length > 120) {
    errors.title = 'Informe um título breve (mínimo 3 caracteres).';
  }
  if (input.content.trim().length < 10 || input.content.trim().length > 1000) {
    errors.content = 'Escreva sua mensagem com pelo menos 10 caracteres.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateContactInput(input: {
  name: string;
  email: string;
  message: string;
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2 || input.name.trim().length > 80) {
    errors.name = 'Informe seu nome.';
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(input.email.trim()) || input.email.trim().length > 120) {
    errors.email = 'Informe um e-mail válido.';
  }
  if (input.message.trim().length < 10 || input.message.trim().length > 1500) {
    errors.message = 'Escreva uma mensagem com pelo menos 10 caracteres.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateProgramInput(input: {
  title: string;
  host: string;
  description: string;
  startTime: string;
  endTime: string;
  days: WeekdayKey[];
}): ValidationResult {
  const errors: Record<string, string> = {};
  if (input.title.trim().length < 2 || input.title.trim().length > 100) {
    errors.title = 'Nome do programa inválido.';
  }
  if (input.host.trim().length < 2 || input.host.trim().length > 100) {
    errors.host = 'Informe o apresentador.';
  }
  if (input.description.trim().length < 5 || input.description.trim().length > 600) {
    errors.description = 'Descrição deve ter entre 5 e 600 caracteres.';
  }
  if (timeToMinutes(input.startTime) < 0) {
    errors.startTime = 'Horário inicial inválido (HH:MM).';
  }
  if (timeToMinutes(input.endTime) < 0) {
    errors.endTime = 'Horário final inválido (HH:MM).';
  }
  if (!input.days || input.days.length === 0) {
    errors.days = 'Selecione pelo menos um dia da semana.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}
