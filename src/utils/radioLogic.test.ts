import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCurrentTrackSlot,
  findCurrentAndNextProgram,
  formatWhatsAppUrl,
  getCurrentWeekdayKey,
  getProgramsForDay,
  isValidStreamUrl,
  parseSuaRadioSlug,
  timeToMinutes,
  validateCommunityPostInput,
  validateContactInput,
  validateProgramInput,
  validateSongRequestInput,
} from './radioLogic';
import type { Program, SuaRadioTrack } from '../types/radio';

const SAMPLE_PROGRAMS: Program[] = [
  {
    id: 'p1',
    title: 'Manhã de Fé',
    host: 'Pr. Lucas Almeida',
    description: 'Devocional diário e louvores.',
    startTime: '06:00',
    endTime: '09:00',
    days: ['seg', 'ter', 'qua', 'qui', 'sex'],
    isActive: true,
  },
  {
    id: 'p2',
    title: 'Conexão Adoração',
    host: 'Camila Rocha',
    description: 'Os maiores sucessos da música gospel.',
    startTime: '09:00',
    endTime: '12:00',
    days: ['seg', 'ter', 'qua', 'qui', 'sex'],
    isActive: true,
  },
  {
    id: 'p3',
    title: 'Vigília da Madrugada',
    host: 'Ministério Pulse',
    description: 'Oração e louvor contínuo.',
    startTime: '22:00',
    endTime: '02:00',
    days: ['seg', 'sab'],
    isActive: true,
  },
];

test('timeToMinutes parses valid HH:MM and rejects malformed values', () => {
  assert.equal(timeToMinutes('06:30'), 390);
  assert.equal(timeToMinutes('00:00'), 0);
  assert.equal(timeToMinutes('23:59'), 1439);
  assert.equal(timeToMinutes('25:00'), -1);
  assert.equal(timeToMinutes('invalid'), -1);
});

test('getCurrentWeekdayKey maps JS dates accurately', () => {
  // 2026-12-11 is a Friday (sex)
  assert.equal(getCurrentWeekdayKey(new Date(2026, 11, 11, 10, 0)), 'sex');
  // 2026-12-13 is a Sunday (dom)
  assert.equal(getCurrentWeekdayKey(new Date(2026, 11, 13, 10, 0)), 'dom');
});

test('findCurrentAndNextProgram identifies current show and upcoming show', () => {
  const fridayMorning = new Date(2026, 11, 11, 7, 30);
  const { current, next } = findCurrentAndNextProgram(SAMPLE_PROGRAMS, fridayMorning);
  assert.equal(current?.id, 'p1');
  assert.equal(next?.id, 'p2');
});

test('findCurrentAndNextProgram handles overnight wraparound show', () => {
  const mondayLate = new Date(2026, 11, 7, 23, 15);
  const { current } = findCurrentAndNextProgram(SAMPLE_PROGRAMS, mondayLate);
  assert.equal(current?.id, 'p3');
});

test('getProgramsForDay sorts shows chronologically and excludes inactive', () => {
  const withInactive: Program[] = [
    ...SAMPLE_PROGRAMS,
    { ...SAMPLE_PROGRAMS[0], id: 'p_off', startTime: '05:00', endTime: '06:00', isActive: false },
  ];
  const monday = getProgramsForDay(withInactive, 'seg');
  assert.deepEqual(
    monday.map((p) => p.id),
    ['p1', 'p2', 'p3'],
  );
});

test('formatWhatsAppUrl normalizes Brazilian numbers and encodes message', () => {
  assert.equal(formatWhatsAppUrl('(49) 99912-3456'), 'https://wa.me/5549999123456');
  assert.equal(
    formatWhatsAppUrl('5549999123456', 'Olá Rádio Pulse'),
    'https://wa.me/5549999123456?text=Ol%C3%A1%20R%C3%A1dio%20Pulse',
  );
});

test('isValidStreamUrl validates HTTP/HTTPS URLs and empty string', () => {
  assert.equal(isValidStreamUrl(''), true);
  assert.equal(isValidStreamUrl('https://stream.radiopulsegospel.com.br/live'), true);
  assert.equal(isValidStreamUrl('ftp://bad-stream.local/live'), false);
  assert.equal(isValidStreamUrl('not-a-url'), false);
});

test('form validators reject empty/invalid inputs and accept valid submissions', () => {
  assert.equal(
    validateSongRequestInput({ listenerName: 'A', city: '', songTitle: '', artist: '' }).valid,
    false,
  );
  assert.equal(
    validateSongRequestInput({
      listenerName: 'Marcos Silva',
      city: 'Chapecó',
      songTitle: 'Bondade de Deus',
      artist: 'Isaías Saad',
      message: 'Para toda minha família!',
    }).valid,
    true,
  );

  assert.equal(
    validateCommunityPostInput({ authorName: 'Ana', city: 'Chapecó', title: 'Oi', content: 'Curto' }).valid,
    false,
  );
  assert.equal(
    validateCommunityPostInput({
      authorName: 'Ana Paula',
      city: 'Chapecó',
      title: 'Oração pela minha mãe',
      content: 'Peço oração pela saúde e restauração completa da minha mãe.',
    }).valid,
    true,
  );

  assert.equal(
    validateContactInput({ name: 'João', email: 'bad-email', message: 'Curta' }).valid,
    false,
  );
  assert.equal(
    validateProgramInput({
      title: 'Tarde com Deus',
      host: 'Pr. Mateus',
      description: 'Palavra e música gospel.',
      startTime: '14:00',
      endTime: '17:00',
      days: ['seg', 'qua'],
    }).valid,
    true,
  );
});

test('parseSuaRadioSlug extracts station slug from SuaRadio URLs', () => {
  assert.equal(
    parseSuaRadioSlug('https://ouvir.suaradio.workers.dev/radio-pulse-gospel-chapeco'),
    'radio-pulse-gospel-chapeco',
  );
  assert.equal(
    parseSuaRadioSlug('https://sua-radio.base44.app/radio/radio-pulse-gospel-chapeco'),
    'radio-pulse-gospel-chapeco',
  );
  assert.equal(parseSuaRadioSlug('https://icecast.example.com/live.mp3'), null);
});

test('computeCurrentTrackSlot computes synchronous track index and offset', () => {
  const tracks: SuaRadioTrack[] = [
    { id: '1', title: 'Louvor 1', file_url: 'https://cdn/1.mp3', duration: 100, order_index: 0, status: 'approved' },
    { id: '2', title: 'Louvor 2', file_url: 'https://cdn/2.mp3', duration: 200, order_index: 1, status: 'approved' },
  ];
  const slot1 = computeCurrentTrackSlot(tracks, 35 * 1000);
  assert.equal(slot1?.track.id, '1');
  assert.equal(slot1?.offsetSeconds, 35);

  const slot2 = computeCurrentTrackSlot(tracks, 150 * 1000);
  assert.equal(slot2?.track.id, '2');
  assert.equal(slot2?.offsetSeconds, 50);

  // Wrap around cycle (300s)
  const slot3 = computeCurrentTrackSlot(tracks, 310 * 1000);
  assert.equal(slot3?.track.id, '1');
  assert.equal(slot3?.offsetSeconds, 10);
});

