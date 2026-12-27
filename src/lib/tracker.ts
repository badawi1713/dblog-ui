import type { Category, EntrySummary } from './api';
import { categories } from './format';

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

export const countDays = (entries: EntrySummary[]) => new Set(entries.map((entry) => entry.entry_date)).size;

/** `entries` sudah urut dari yang terbaru, jadi yang pertama ditemukan adalah yang terakhir ditulis. */
export function categoryTotals(entries: EntrySummary[]): { category: Category; count: number; latest: EntrySummary | undefined }[] {
  return categories.map((category) => {
    const own = entries.filter((entry) => entry.category === category);
    return { category, count: own.length, latest: own[0] };
  });
}
