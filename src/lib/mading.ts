import type { BoardNote, CalendarEvent } from './api';
import type { NoteStyle } from './note-text';

/** Warna pastelnya sama di kedua tema, jadi tulisannya selalu tinta gelap. Daftarnya sama dengan NOTE_COLORS di backend. */
export const noteColors: Record<string, { className: string; label: string }> = {
  kuning: { className: 'bg-note-yellow', label: 'Kuning' },
  'merah-muda': { className: 'bg-note-pink', label: 'Merah muda' },
  biru: { className: 'bg-note-blue', label: 'Biru' },
  hijau: { className: 'bg-note-green', label: 'Hijau' },
  ungu: { className: 'bg-note-lilac', label: 'Ungu' },
  persik: { className: 'bg-note-peach', label: 'Persik' },
  putih: { className: 'bg-note-white', label: 'Putih' },
  'abu-abu': { className: 'bg-note-gray', label: 'Abu-abu' },
};

export interface NoteDraft { name: string; body: string; styles: NoteStyle[]; color: string; pokemon: number | null; website: string; image?: 'lepas' }

/** Catatan bergambar dikirim sebagai formulir, yang tanpa gambar cukup JSON. */
export function noteBody(draft: NoteDraft, photo: File | null): string | FormData {
  if (!photo) return JSON.stringify(draft);
  const form = new FormData();
  for (const [key, value] of Object.entries(draft)) form.set(key, typeof value === 'string' ? value : JSON.stringify(value));
  form.set('file', photo);
  return form;
}

export const eventKinds = {
  libur: { label: 'Libur nasional', className: 'bg-tile-coral' },
  cuti: { label: 'Cuti bersama', className: 'bg-tile-yellow' },
  'ulang-tahun': { label: 'Ulang tahun', className: 'bg-tile-pink' },
  acara: { label: 'Acara', className: 'bg-tile-teal' },
} as const;
/** Ulang tahun datang dari profil, jadi tidak bisa dipilih saat menambah acara. */
export const editableKinds = ['libur', 'cuti', 'acara'] as const;
const kindOrder = Object.keys(eventKinds);

const DAY_MS = 86_400_000;
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

export function countdown(event: Pick<CalendarEvent, 'starts_on' | 'ends_on'>, today: string): string {
  const days = daysBetween(today, event.starts_on);
  if (days > 1) return `${days} hari lagi`;
  if (days === 1) return 'Besok';
  if (days === 0) return 'Hari ini';
  return 'Lagi berlangsung';
}

/** Acara di satu tanggal. Libur nasional didahulukan, karena warnanya yang dipakai di kalender. */
export const eventsOn = (events: CalendarEvent[], date: string) =>
  events.filter((event) => event.starts_on <= date && event.ends_on >= date).toSorted((a, b) => kindOrder.indexOf(a.kind) - kindOrder.indexOf(b.kind));

export function shiftMonth(month: string, by: number): string {
  const [year, index] = month.split('-').map(Number) as [number, number];
  return new Date(Date.UTC(year, index - 1 + by, 1)).toISOString().slice(0, 7);
}

export function monthRange(month: string): { from: string; to: string } {
  const next = Date.parse(`${shiftMonth(month, 1)}-01`);
  return { from: `${month}-01`, to: new Date(next - DAY_MS).toISOString().slice(0, 10) };
}

/**
 * Selalu dari yang terbaru. Catatan sendiri yang belum disetujui tidak ada di daftar publik,
 * jadi disisipkan di halaman pertama sesuai tanggalnya.
 */
export function arrangeNotes(shown: BoardNote[], own: BoardNote[], page: number): BoardNote[] {
  const mine = new Map(own.map((note) => [note.id, note]));
  const listed = new Set(shown.map(({ id }) => id));
  const waiting = page === 1 ? own.filter(({ id, status }) => status !== 'tampil' && !listed.has(id)) : [];
  return [...shown.map((note) => mine.get(note.id) ?? note), ...waiting].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}

/** Isi ubin tanggal: 10, 10/11, 10/11/12, lalu 10-15 kalau lebih dari tiga hari. Yang lewat bulan cukup tanggal mulainya. */
export function tileDays({ starts_on, ends_on }: Pick<CalendarEvent, 'starts_on' | 'ends_on'>): string {
  const [first, last] = [starts_on, ends_on].map((date) => Number(date.slice(8))) as [number, number];
  if (starts_on.slice(0, 7) !== ends_on.slice(0, 7)) return String(first);
  return last - first > 2 ? `${first}-${last}` : Array.from({ length: last - first + 1 }, (_, i) => first + i).join('/');
}
