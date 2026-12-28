import { expect, test } from 'vitest';
import type { BoardNote, CalendarEvent } from './api';
import { arrangeNotes, countdown, eventsOn, monthRange, shiftMonth, tileDays } from './mading';

const event = (starts_on: string, ends_on = starts_on, kind: CalendarEvent['kind'] = 'libur') => ({ id: `${starts_on}-${kind}`, title: 'x', kind, starts_on, ends_on, start_time: null, note: '' });

test('hitung mundur dalam hari, juga saat berganti tahun', () => {
  const today = '2026-12-27';
  expect(countdown(event('2027-01-01'), today)).toBe('5 hari lagi');
  expect(countdown(event('2026-12-28'), today)).toBe('Besok');
  expect(countdown(event('2026-12-27'), today)).toBe('Hari ini');
  expect(countdown(event('2026-12-26', '2026-12-28'), today)).toBe('Lagi berlangsung');
});

test('acara beberapa hari ada di tiap tanggalnya, dan libur didahulukan', () => {
  const events = [event('2027-03-09', '2027-03-12', 'acara'), event('2027-03-10', '2027-03-11')];
  expect(eventsOn(events, '2027-03-10').map(({ kind }) => kind)).toEqual(['libur', 'acara']);
  expect(eventsOn(events, '2027-03-12').map(({ kind }) => kind)).toEqual(['acara']);
  expect(eventsOn(events, '2027-03-13')).toEqual([]);
});

test('rentang bulan mengikuti panjang bulannya', () => {
  expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  expect(monthRange('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
});

test('catatan milik sendiri di depan halaman pertama dan tidak muncul dua kali', () => {
  const note = (id: string) => ({ id }) as BoardNote;
  expect(arrangeNotes([note('a'), note('b')], [note('b'), note('c')], 1).map(({ id }) => id)).toEqual(['b', 'c', 'a']);
  expect(arrangeNotes([note('a'), note('b')], [note('b')], 2).map(({ id }) => id)).toEqual(['a']);
});

test('ubin tanggal menulis tiap harinya sampai tiga hari', () => {
  const tile = (starts_on: string, ends_on: string) => tileDays({ starts_on, ends_on });
  expect(tile('2027-03-08', '2027-03-08')).toBe('8');
  expect(tile('2027-03-10', '2027-03-11')).toBe('10/11');
  expect(tile('2027-03-10', '2027-03-12')).toBe('10/11/12');
  expect(tile('2027-03-10', '2027-03-15')).toBe('10-15');
  expect(tile('2027-03-31', '2027-04-01')).toBe('31');
});
