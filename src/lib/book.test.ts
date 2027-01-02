import { expect, test } from 'vitest';
import { bookPercent, formatDuration, readElsewhere } from './book';

test('100% hanya saat bukunya selesai', () => {
  expect(bookPercent(0, 300)).toBe(0);
  expect(bookPercent(299, 300)).toBe(99);
  expect(bookPercent(300, 300)).toBe(100);
});

test('halaman catatan yang sedang diedit tidak dihitung dua kali', () => {
  const book = { id: 'a', read: 70 };
  expect(readElsewhere(book, null)).toBe(70);
  expect(readElsewhere(book, { book: { id: 'a' }, pages_read: 20 })).toBe(50);
  expect(readElsewhere(book, { book: { id: 'b' }, pages_read: 20 })).toBe(70);
});

test('lama membaca ditulis dalam jam dan menit', () => {
  expect([45, 60, 75, 1440].map(formatDuration)).toEqual(['45 menit', '1 jam', '1 jam 15 menit', '24 jam']);
});
