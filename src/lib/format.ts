import type { Status } from './api';


const day = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' });
const shortDay = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const month = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Tanggal catatan tidak punya jam, jadi selalu dibaca sebagai UTC supaya tidak bergeser sehari. */
export const formatDay = (date: string) => day.format(new Date(`${date}T00:00:00Z`));
/** Lengkap dengan harinya. Jam ditulis dengan titik, sesuai kebiasaan Indonesia: Selasa, 1 Desember 2026, 15.28. */
export const formatMoment = (date: string, time: string | null) => [formatWeekday(date), formatDay(date), time?.replace(':', '.')].filter(Boolean).join(', ');
export const formatMonth = (value: string) => month.format(new Date(`${value.slice(0, 7)}-01T00:00:00Z`));
export const formatNumber = (n: number | null) => (n === null ? 'Tanpa nomor' : `No. ${padNumber(n)}`);

export const statusLabel: Record<Status, string> = { draft: 'Draft', privat: 'Privat', publik: 'Publik' };
export const statuses = Object.keys(statusLabel) as Status[];

const stamp = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' });
/** Waktu kejadian dalam WIB: 27 Des 2026, 17.30. */
export const formatStamp = (iso: string) => stamp.format(new Date(iso));
const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'long', timeZone: 'UTC' });
export const formatWeekday = (date: string) => weekday.format(new Date(`${date}T00:00:00Z`));

/** Tanggal hari ini menurut jam perangkat, bukan UTC. */
export function today(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

const jakarta = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' });
/** Tanggal hari ini di tempat pemilik. Server produksi memakai UTC, jadi jam perangkat tidak bisa dipakai di sana. */
export const todayInJakarta = (now = new Date()) => jakarta.format(now);

export function clock(now = new Date()): string {
  return [now.getHours(), now.getMinutes()].map((n) => String(n).padStart(2, '0')).join(':');
}

export const formatShortDay = (date: string) => shortDay.format(new Date(`${date}T00:00:00Z`));
export const padNumber = (n: number) => String(n).padStart(3, '0');
export const formatPeriod = (started: string, ended: string | null) => `${formatMonth(started)} sampai ${ended ? formatMonth(ended) : 'sekarang'}`;

/** Emoji di depan teks dilepas, dipakai di tempat yang sudah punya ikon sendiri. */
export const withoutEmoji = (text: string) => text.replace(/^(?:\p{Extended_Pictographic}[\p{Emoji_Modifier}\u{fe0f}\u{200d}]*)+\s*/u, '') || text;

const stampDate = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
/** Untuk stempel paspor: 28 DES 2026. */
export const formatStampDate = (date: string) => stampDate.format(new Date(`${date}T00:00:00Z`)).toUpperCase();
