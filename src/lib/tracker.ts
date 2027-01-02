import type { Category, EntrySummary } from './api';

export interface TrackedDay { day: number; date: string; entries: EntrySummary[] }

/** Minggu dimulai hari Senin. Sel di luar bulan ini bernilai null. */
export function monthWeeks(month: string, entries: EntrySummary[]): (TrackedDay | null)[][] {
  const [year, index] = month.split('-').map(Number) as [number, number];
  const offset = (new Date(Date.UTC(year, index - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, index, 0)).getUTCDate();
  const cells: (TrackedDay | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= length; day += 1) {
    const date = `${month}-${String(day).padStart(2, '0')}`;
    cells.push({ day, date, entries: entries.filter((entry) => entry.entry_date === date) });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

/** Catatan yang dibuka dari satu tanggal: yang kategorinya sama dengan catatan yang sedang dibaca, atau yang terbaru. */
export const noteToOpen = (entries: EntrySummary[], category: string) => entries.find((entry) => entry.category.slug === category) ?? entries[0];

export const countDays = (entries: EntrySummary[]) => new Set(entries.map((entry) => entry.entry_date)).size;

/** Ubin kategori di beranda: paling banyak `slots`. Kalau kategorinya lebih, ubin terakhir menjadi tombol untuk sisanya. */
export const splitTiles = <T>(all: T[], slots = 6): { shown: T[]; rest: T[] } =>
  (all.length <= slots ? { shown: all, rest: [] } : { shown: all.slice(0, slots - 1), rest: all.slice(slots - 1) });

export const categoryTotals = (categories: Category[], entries: EntrySummary[]) =>
  categories.map((category) => ({ category, count: entries.filter((entry) => entry.category.slug === category.slug).length }));
