import type { Recap } from './api';
import { monthWeeks } from './tracker';

export interface RecapMonth { month: string; tracked: number; weeks: ({ date: string; category: string | null } | null)[][] }

/**
 * Dua belas bulan untuk kalender setahun. Satu hari hanya satu warna: kategori yang paling jarang tahun itu,
 * supaya kejadian langka tidak tertutup catatan ngoding yang ada hampir tiap hari.
 */
export function recapMonths({ year, days, categories }: Pick<Recap, 'year' | 'days' | 'categories'>): RecapMonth[] {
  const count = new Map(categories.map((category) => [category.slug, category.count]));
  const byDate = new Map(days.map((day) => [day.date, day.categories.toSorted((a, b) => count.get(a)! - count.get(b)!)[0]!]));
  return Array.from({ length: 12 }, (_, index) => {
    const month = `${year}-${String(index + 1).padStart(2, '0')}`;
    return {
      month,
      tracked: days.filter(({ date }) => date.startsWith(month)).length,
      weeks: monthWeeks(month, []).map((week) => week.map((cell) => cell && { date: cell.date, category: byDate.get(cell.date) ?? null })),
    };
  });
}

/** Bulan dengan hari tercatat terbanyak. Kalau seri, yang lebih dulu. */
export const busiestMonth = (months: RecapMonth[]) => months.reduce((top, month) => (month.tracked > top.tracked ? month : top));
export const peakHour = (byHour: number[]) => byHour.indexOf(Math.max(...byHour));
