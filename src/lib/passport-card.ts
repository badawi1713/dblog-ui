import type { Zodiac } from './api';

/** Yang tampil dari tanggal lahirnya. Tanggal lengkapnya sendiri tidak pernah digambar. */
export type Shown = 'umur' | 'bulan' | 'zodiak';

/** Isi paspor buatan pengunjung. Tidak pernah dikirim ke server: diketik, digambar, dan disimpan di browsernya sendiri. */
export interface PassportCard { title: string; badge: string; footer: string; greeting: string; favorite: string; job: string; name: string; born: string; shown: Shown; skills: string; color: string }

export const cardColors: Record<string, { label: string; frame: string; paper: string }> = {
  hijau: { label: 'Hijau', frame: 'bg-tile-green', paper: 'bg-note-green' },
  biru: { label: 'Biru', frame: 'bg-tile-sky', paper: 'bg-note-blue' },
  ungu: { label: 'Ungu', frame: 'bg-tile-lilac', paper: 'bg-note-lilac' },
  pink: { label: 'Pink', frame: 'bg-tile-pink', paper: 'bg-note-pink' },
  oranye: { label: 'Oranye', frame: 'bg-tile-coral', paper: 'bg-note-peach' },
  kuning: { label: 'Kuning', frame: 'bg-tile-yellow', paper: 'bg-note-yellow' },
  putih: { label: 'Putih', frame: 'bg-tile-white', paper: 'bg-note-white' },
  'abu-abu': { label: 'Abu-abu', frame: 'bg-tile-gray', paper: 'bg-note-ash' },
};

export const MAX_SKILLS = 8;

/** "React, , react,  Figma" menjadi ["React", "Figma"]. */
export function parseSkills(text: string): string[] {
  const seen = new Map<string, string>();
  for (const part of text.split(/[,\n]/)) {
    const name = [...part.trim().replace(/\s+/g, ' ')].slice(0, 20).join('');
    if (name && !seen.has(name.toLowerCase())) seen.set(name.toLowerCase(), name);
  }
  return [...seen.values()].slice(0, MAX_SKILLS);
}

export const fileNameOf = (name: string, kind = 'paspor') => {
  const slug = name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return slug ? `${kind}-${slug}.png` : `${kind}.png`;
};

/** Hari terakhir tiap zodiak. Sama dengan `portfolio/zodiac.ts` di backend. */
const lastDays: [string, Zodiac][] = [
  ['01-19', 'capricorn'], ['02-18', 'aquarius'], ['03-20', 'pisces'], ['04-19', 'aries'], ['05-20', 'taurus'], ['06-20', 'gemini'],
  ['07-22', 'cancer'], ['08-22', 'leo'], ['09-22', 'virgo'], ['10-22', 'libra'], ['11-21', 'scorpio'], ['12-21', 'sagittarius'],
];

const monthFormat = new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: 'UTC' });
/** 8 menjadi Agustus. */
export const monthName = (month: number) => monthFormat.format(Date.UTC(2000, month - 1));

/** Null kalau tanggalnya belum lengkap, belum terjadi, atau lebih dari 120 tahun lalu. */
export function birthInfo(born: string, today: string): { sign: Zodiac; month: string; age: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(born) || born > today) return null;
  const age = Number(today.slice(0, 4)) - Number(born.slice(0, 4)) - (today.slice(5) < born.slice(5) ? 1 : 0);
  if (age > 120) return null;
  return { sign: lastDays.find(([last]) => born.slice(5) <= last)?.[1] ?? 'capricorn', month: monthName(Number(born.slice(5, 7))), age };
}
