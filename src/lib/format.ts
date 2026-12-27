import type { Category } from './api';

export const categoryLabel: Record<Category, string> = {
  gym: 'Gym', pokemon: 'Pokemon', gambar: 'Gambar', kode: 'Kode', harian: 'Harian',
};
export const categories = Object.keys(categoryLabel) as Category[];

const day = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Tanggal catatan tidak punya jam, jadi selalu dibaca sebagai UTC supaya tidak bergeser sehari. */
export const formatDay = (date: string) => day.format(new Date(`${date}T00:00:00Z`));
export const formatMonth = (value: string) => month.format(new Date(`${value.slice(0, 7)}-01T00:00:00Z`));
export const formatNumber = (n: number) => `No. ${String(n).padStart(3, '0')}`;
