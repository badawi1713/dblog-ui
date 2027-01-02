import { describe, expect, it } from 'vitest';
import type { Category, EntrySummary } from './api';
import { categoryTotals, countDays, monthWeeks, noteToOpen, splitTiles } from './tracker';

const entry = (entry_date: string, category: string, number = 1) => ({ entry_date, category: { slug: category }, number }) as EntrySummary;

describe('monthWeeks', () => {
  it.each([
    ['2026-12', 1, 31, 5], // mulai hari Selasa
    ['2027-02', 0, 28, 4], // tepat empat minggu
    ['2028-02', 1, 29, 5], // kabisat
    ['2026-11', 6, 30, 6], // mulai hari Minggu
  ])('%s: %i sel kosong di awal, %i hari, %i minggu', (month, blanks, days, weeks) => {
    const result = monthWeeks(month, []);
    expect(result).toHaveLength(weeks);
    expect(result.every((week) => week.length === 7)).toBe(true);
    expect(result.flat().findIndex(Boolean)).toBe(blanks);
    expect(result.flat().filter(Boolean)).toHaveLength(days);
  });

  it('menaruh beberapa catatan di tanggal yang sama', () => {
    const cells = monthWeeks('2026-12', [entry('2026-12-05', 'gym', 2), entry('2026-12-05', 'kode', 1), entry('2026-11-05', 'gym')]).flat();
    expect(cells.find((cell) => cell?.day === 5)?.entries.map((e) => e.number)).toEqual([2, 1]);
  });
});

it('menghitung hari dan kategori', () => {
  const entries = [entry('2026-12-05', 'gym', 3), entry('2026-12-05', 'gym', 2), entry('2026-12-01', 'kode', 1)];
  expect(countDays(entries)).toBe(2);
  const categories = ['gym', 'buku', 'kode'].map((slug) => ({ slug })) as Category[];
  expect(categoryTotals(categories, entries).map((t) => t.count)).toEqual([2, 0, 1]);
});

it('membuka catatan dari kategori yang sama dulu, lalu yang terbaru', () => {
  const notes = [entry('2026-12-01', 'kode'), entry('2026-12-01', 'gym')];
  expect(noteToOpen(notes, 'gym')).toBe(notes[1]);
  expect(noteToOpen(notes, 'cafe')).toBe(notes[0]);
  expect(noteToOpen([], 'gym')).toBeUndefined();
});

it('splitTiles menyisakan ubin terakhir untuk Lainnya hanya kalau kategorinya lebih dari enam', () => {
  expect(splitTiles([1, 2, 3, 4, 5, 6])).toEqual({ shown: [1, 2, 3, 4, 5, 6], rest: [] });
  expect(splitTiles([1, 2, 3, 4, 5, 6, 7, 8])).toEqual({ shown: [1, 2, 3, 4, 5], rest: [6, 7, 8] });
});
