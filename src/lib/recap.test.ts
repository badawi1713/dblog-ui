import { expect, it } from 'vitest';
import type { CategoryRef } from './api';
import { busiestMonth, peakHour, recapMonths } from './recap';

const category = (slug: string, count: number): CategoryRef & { count: number } => ({ slug, name: slug, icon: 'leaf', color: 'green', count });
const months = recapMonths({
  year: 2028, categories: [category('kode', 200), category('gym', 50), category('cafe', 3)],
  days: [{ date: '2028-02-01', categories: ['kode'] }, { date: '2028-02-29', categories: ['cafe', 'gym', 'kode'] }, { date: '2028-05-10', categories: ['gym', 'kode'] }],
});

it('mewarnai hari dengan kategori yang paling jarang', () => {
  const colors = new Map(months.flatMap(({ weeks }) => weeks.flat()).filter((day) => day !== null).map(({ date, category: own }) => [date, own]));
  expect(colors.size).toBe(366);
  expect([colors.get('2028-02-01'), colors.get('2028-02-29'), colors.get('2028-05-10'), colors.get('2028-05-11')]).toEqual(['kode', 'cafe', 'gym', null]);
});

it('mencari bulan dan jam yang paling ramai', () => {
  expect(busiestMonth(months)).toMatchObject({ month: '2028-02', tracked: 2 });
  expect(peakHour([0, 5, 9, 9, 1])).toBe(2);
});
