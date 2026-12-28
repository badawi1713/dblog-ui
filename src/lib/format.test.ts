import { expect, test } from 'vitest';
import { formatMoment, withoutEmoji } from './format';

test('tanggal catatan memuat hari, dan jamnya kalau ada', () => {
  expect(formatMoment('2026-12-01', null)).toBe('Selasa, 1 Desember 2026');
  expect(formatMoment('2026-12-27', '15:28')).toBe('Minggu, 27 Desember 2026, 15.28');
});

test('emoji di depan dilepas, isinya tetap utuh', () => {
  expect(withoutEmoji('☕ Kopi Susu')).toBe('Kopi Susu');
  expect(withoutEmoji('☕️🍑Black Peach')).toBe('Black Peach');
  expect(withoutEmoji('Kopi ☕ Susu')).toBe('Kopi ☕ Susu');
  expect(withoutEmoji('7 Up')).toBe('7 Up');
  expect(withoutEmoji('☕')).toBe('☕');
});
