import type { PokemonGender, PokemonType } from './pokemon';
import type { NoteStyle } from './note-text';
import { createIsomorphicFn } from '@tanstack/react-start';
import { getRequestHeader } from '@tanstack/react-start/server';

export interface CategoryRef { slug: string; name: string; icon: string; color: string }
export interface Category extends CategoryRef { show_in_gallery: boolean }
export interface AdminCategory extends Category { id: string; position: number; entry_count: number; created_at: string; updated_at: string; created_by: string | null; updated_by: string | null }
export type Status = 'draft' | 'privat' | 'publik';
export interface Tag { name: string; slug: string }
export interface Cover { id: string; width: number; height: number; alt: string }
export interface EntrySummary {
  id: string;
  /** Urutan catatan publik dari tanggal terlama. Kosong selama catatannya belum publik. */
  number: number | null;
  title: string;
  slug: string;
  excerpt: string;
  /** Potongan isi, hanya ada di daftar. */
  preview?: string;
  category: CategoryRef;
  status: Status;
  entry_date: string;
  /** Jam setempat, JJ:MM. */
  entry_time: string | null;
  /** Perkiraan kkal yang terbakar. */
  calories: number | null;
  /** Halaman buku yang dibaca di catatan ini. */
  pages_read: number | null;
  /** Lama membaca di catatan ini, dalam menit. */
  minutes_read: number | null;
  /** Pertemuan yang lulus dan lama belajar di catatan ini. */
  lessons_passed: number | null;
  minutes_studied: number | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  created_by: string | null;
  updated_by: string | null;
  tags: Tag[];
  cover: Cover | null;
}
/** `read` dan `minutes` adalah halaman dan lama membaca sampai catatan ini. */
export interface EntryBook { id: string; title: string; author: string; pages: number; year: number | null; synopsis: string; cover: Cover | null; read: number; minutes: number }
/** Satu buku di rak satu tahun. `read` adalah total sampai akhir tahun itu. */
export interface ShelfBook { id: string; title: string; author: string; pages: number; cover: Cover | null; read_in_year: number; read: number; minutes: number; finished: boolean; slug: string }
export interface ShelfYear { year: number; pages: number; minutes: number; finished: number; books: ShelfBook[] }
export interface AdminBook extends EntryBook { entry_count: number; last_read_on: string | null; created_at: string; updated_at: string; created_by: string | null; updated_by: string | null }
/** `passed` dan `minutes` adalah pertemuan yang lulus dan lama belajar sampai catatan ini. */
/** Barang yang ingin dibeli. Harga dan tabungannya rupiah bulat. `saved` sudah termasuk saldo awal dan semua tabungan, `deposits` adalah berapa kali menabung. */
export interface Goal { id: string; name: string; note: string; url: string; price: number; saved: number; deposits: number; last_saved_on: string | null; target_at: string; cover: Cover | null; bought: boolean }
export interface AdminGoal extends Goal { opening: number; is_public: boolean; created_at: string; updated_at: string; created_by: string | null; updated_by: string | null }
export interface GoalDetail extends AdminGoal { savings: { id: string; amount: number; saved_on: string; created_at: string }[] }

export interface EntryCourse { id: string; name: string; lessons: number | null; passed: number; minutes: number }
export interface AdminCourse extends EntryCourse { entry_count: number; last_studied_on: string | null; created_at: string; updated_at: string; created_by: string | null; updated_by: string | null }
export interface EntryDetail extends EntrySummary { body_md: string; book: EntryBook | null; course: EntryCourse | null }
export interface ProfileLink { label: string; url: string }
export interface Profile {
  name: string; headline: string; intro: string; about_md: string; skills: string[];
  links: ProfileLink[]; photo: Cover | null; age: number | null; zodiac?: Zodiac | null; greeting: string; favorite: string;
  /** Label di foto paspor. */
  passport_badge: string; passport_shows: 'umur' | 'bulan' | 'zodiak';
  /** Angka 1 sampai 12, hanya kalau pemiliknya memilih menampilkan bulan. */
  month?: number | null;
  created_at: string; updated_at: string; updated_by: string | null;
}
/** Tanggal lahir hanya ada di jawaban admin. Pengunjung cukup menerima umurnya. */
export type Zodiac = 'aries' | 'taurus' | 'gemini' | 'cancer' | 'leo' | 'virgo' | 'libra' | 'scorpio' | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces';
export interface AdminProfile extends Profile { birth_date: string | null }
export interface ProjectSummary {
  id: string; title: string; slug: string; summary: string; role: string; year: number; stack: string[];
  url: string; repo_url: string; status: Status; position: number; published_at: string | null; created_at: string; updated_at: string; created_by: string | null; updated_by: string | null; cover: Cover | null;
}
export interface ProjectDetail extends ProjectSummary { body_md: string }
/** Bulan ditulis YYYY-MM. `ended` null berarti masih bekerja di sana. */
export interface Experience { id: string; company: string; role: string; started: string; ended: string | null; summary: string; created_at: string; updated_at: string; created_by: string | null; updated_by: string | null }
export interface Pokemon { number: number; /** Nomor National Dex, untuk ditampilkan. */ dex: number; name: string; types: PokemonType[]; /** HP, Attack, Defense, Sp. Atk, Sp. Def, Speed. */ stats: number[]; genders: PokemonGender[]; /** Data URI. */ sprite: string; sprite_female: string | null }
export interface TeamMember extends Omit<Pokemon, 'genders' | 'sprite_female'> { id: string; position: number; nickname: string; /** Kosong kalau disimpan sebelum gender dicatat. */ gender: PokemonGender | null; level: number | null; reason: string; updated_at: string }
export interface AdminTeamMember extends TeamMember { created_at: string; created_by: string | null; updated_by: string | null }
export interface Weather {
  place: string; kind: 'cerah' | 'cerah-berawan' | 'berawan' | 'kabut' | 'gerimis' | 'hujan' | 'petir' | 'badai-angin'; is_day: boolean;
  temperature: number; humidity: number;
  /** Jam WIB, JJ:MM. */
  sunrise: string; sunset: string; observed_at: string;
}
/** Menit di tiap jam, 24 angka dari jam 00. Null berarti belum tercatat. */
export interface DailyHours { date: string; coding: number[] | null; screen: number[] | null }
export interface Neighbor { slug: string; title: string; entry_date: string }
export interface Neighbors { older: Neighbor | null; newer: Neighbor | null }
export interface Recap {
  year: number; total: number;
  categories: (CategoryRef & { count: number })[];
  days: { date: string; categories: string[] }[];
  streak: { days: number; from: string; to: string } | null;
  photos: { id: string; slug: string; title: string; entry_date: string; cover: Cover }[];
  /** Menit ngoding di tiap jam, dijumlah setahun. */
  coding: { minutes: number; by_hour: number[]; busiest: { date: string; minutes: number } } | null;
  gym: { workouts: number; sets: number; calories: number | null; favorite: { name: string; count: number } | null } | null;
}
/** Set terberat di satu latihan. Beban kosong berarti memakai berat badan. */
export interface GymSession { date: string; slug: string; sets: number; weight: number | null; reps: number }
/** Di gerakan bantuan, bebannya adalah bantuan mesin, jadi makin kecil makin berat. */
export interface GymExercise { name: string; assisted: boolean; sessions: GymSession[]; best: GymSession }
export interface CalendarEvent {
  id: string; title: string; kind: 'libur' | 'cuti' | 'ulang-tahun' | 'acara'; starts_on: string; ends_on: string;
  /** Jam WIB, JJ:MM. */
  start_time: string | null; note: string;
}
export interface AdminEvent extends CalendarEvent { created_at: string; updated_at: string; created_by: string | null; updated_by: string | null }
export type NoteStatus = 'menunggu' | 'tampil' | 'ditolak';
export interface BoardNote {
  id: string; name: string; body: string; styles: NoteStyle[]; color: string;
  /** Balasan admin: teks atau emoji sampai 15 karakter, atau kosong. */
  reply: string; by_admin: boolean; image: (Cover & { animated?: boolean }) | null; pokemon: { number: number; name: string } | null; reply_pokemon: { number: number; name: string } | null;
  created_at: string;
  /** Hanya berubah saat isinya diedit. */
  updated_at: string;
  reviewed_at: string | null;
  /** Hanya ada di catatan milik sendiri dan di admin. */
  status?: NoteStatus;
}
export interface AdminNote extends BoardNote { status: NoteStatus; reviewed_by: string | null; ip: string | null; deleted_at: string | null }
export interface NoteLog {
  id: string; action: 'created' | 'updated' | 'reviewed' | 'deleted'; by_admin: boolean; actor: string | null; ip: string | null; created_at: string;
  old_values: { body?: string; status?: NoteStatus; reply?: string; image?: boolean; pokemon?: number | null; reply_pokemon?: number | null } | null; new_values: { body?: string; status?: NoteStatus; reply?: string; image?: boolean; pokemon?: number | null; reply_pokemon?: number | null } | null;
}
/** Hanya jumlahnya. Hari sebelum pencatatan dimulai tidak ikut dikirim. */
export interface VisitorStats { today: number; total: number; since: string; days: { date: string; count: number }[] }
/** Kritik dan saran anonim. Hanya terbaca di admin. */
export interface FeedbackMessage { id: string; body: string; read_at: string | null; created_at: string }
export interface Activity {
  id: string; action: 'created' | 'updated' | 'deleted' | 'reviewed' | 'login' | 'logout' | 'login_failed' | 'password_changed' | 'password_change_failed';
  type: 'entry' | 'category' | 'book' | 'course' | 'project' | 'experience' | 'profile' | 'media' | 'event' | 'goal' | 'board_note' | 'feedback' | 'user';
  /** Nama datanya sekarang, juga setelah dihapus. */
  subject: string | null; by_admin: boolean; actor: string | null; ip: string | null; created_at: string;
  old_values: Record<string, unknown> | null; new_values: Record<string, unknown> | null;
}
export interface Page<T> {
  data: T[];
  meta: { current_page: number; per_page: number; total: number; last_page: number };
}

export class ApiError extends Error {
  constructor(readonly status: number, message: string, readonly details: Record<string, string[]> = {}) {
    super(message);
    this.name = 'ApiError';
  }
}

const SERVER_TROUBLE = 'Servernya lagi bermasalah. Tunggu sebentar, lalu coba lagi.';

/** Saat SSR, API dihubungi langsung. IP dan cookie pengunjung diteruskan supaya batas akses dihitung per orang. */
const target = createIsomorphicFn()
  .server(() => {
    const headers: Record<string, string> = {};
    const ip = getRequestHeader('x-forwarded-for')?.split(',').at(-1)?.trim();
    const cookie = getRequestHeader('cookie');
    if (ip) headers['x-forwarded-for'] = ip;
    if (cookie) headers.cookie = cookie;
    return { base: process.env.API_INTERNAL_URL ?? 'http://127.0.0.1:4000', headers };
  })
  .client(() => ({ base: '', headers: {} as Record<string, string> }));

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const { base, headers } = target();
  let res: Response;
  try {
    res = await fetch(`${base}/api/v1${path}`, {
      ...init,
      headers: {
        ...headers,
        ...(typeof init.body === 'string' ? { 'content-type': 'application/json' } : {}),
        ...init.headers,
      },
      signal: init.signal ?? AbortSignal.timeout(30_000),
    });
  } catch {
    // Saat SSR yang putus adalah hubungan antar server, jadi pengunjung tidak perlu disuruh mengecek internetnya.
    if (base) throw new ApiError(503, SERVER_TROUBLE);
    throw new ApiError(0, 'Servernya nggak bisa dihubungi. Cek internetmu, lalu coba lagi.');
  }
  if (res.status === 204) return undefined as T;
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, body?.error?.message ?? (res.status === 413 ? 'Ukurannya kebesaran. Kecilkan dulu, lalu coba lagi.' : SERVER_TROUBLE), body?.error?.details);
  return body as T;
}

export function query(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== '') search.set(key, String(value));
  const text = search.toString();
  return text ? `?${text}` : '';
}

export const mediaUrl = (id: string) => `/api/v1/media/${id}`;

/** Browser memilih ukuran yang pas dengan tempat tampil dan ketajaman layarnya. Lebarnya sama dengan VARIANT_WIDTHS di backend. Gambar kecil hanya punya satu ukuran. */
export function mediaSrcSet({ id, width }: Pick<Cover, 'id' | 'width'>): string | undefined {
  const smaller = [480, 960].filter((w) => w < width).map((w) => `${mediaUrl(id)}?w=${w} ${w}w`);
  return smaller.length > 0 ? [...smaller, `${mediaUrl(id)} ${width}w`].join(', ') : undefined;
}
