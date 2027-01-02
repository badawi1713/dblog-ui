import type { Activity } from './api';

export const activityTypes = {
  entry: 'Catatan', category: 'Kategori', book: 'Buku', course: 'Mata kuliah', project: 'Proyek', experience: 'Pengalaman', profile: 'Profil', media: 'Gambar', event: 'Kalender', goal: 'Target beli', board_note: 'Papan', feedback: 'Saran', pokemon: 'Pokémon', user: 'Login',
} as const;
export type ActivityType = keyof typeof activityTypes;

const nouns: Record<ActivityType, string> = {
  entry: 'catatan', category: 'kategori', book: 'buku', course: 'mata kuliah', project: 'proyek', experience: 'pengalaman', profile: 'Profil', media: 'gambar', event: 'acara', goal: 'target beli', board_note: 'catatan papan', feedback: 'kritik dan saran', pokemon: 'Pokémon', user: 'akun',
};
const verbs: Record<Activity['action'], string> = {
  created: 'Menambah', updated: 'Mengubah', deleted: 'Menghapus', reviewed: 'Mereview', login: 'Login ke admin', logout: 'Keluar dari admin', login_failed: 'Gagal login ke admin',
  password_changed: 'Mengganti password admin', password_change_failed: 'Gagal mengganti password admin',
};
export function headline({ action, type }: Pick<Activity, 'action' | 'type'>): string {
  if (type === 'user') return action === 'created' ? 'Membuat akun admin' : action === 'updated' ? 'Mengubah akun admin' : verbs[action];
  return `${type === 'media' && action === 'created' ? 'Mengupload' : verbs[action]} ${nouns[type]}`;
}

const fields: Record<string, string> = {
  title: 'Judul', slug: 'Slug', excerpt: 'Cuplikan', body_md: 'Isi', category: 'Kategori', status: 'Status', entry_date: 'Tanggal', entry_time: 'Jam', calories: 'Kalori', tags: 'Tag', cover_id: 'Cover',
  name: 'Nama', icon: 'Ikon', color: 'Warna', position: 'Urutan', show_in_gallery: 'Tampil di galeri',
  summary: 'Ringkasan', role: 'Peran', year: 'Tahun', stack: 'Teknologi', url: 'Alamat website', repo_url: 'Alamat kode',
  author: 'Penulis', synopsis: 'Sinopsis', pages: 'Jumlah halaman', book: 'Buku', pages_read: 'Halaman dibaca', minutes_read: 'Lama membaca (menit)',
  course: 'Mata kuliah', lessons: 'Jumlah pertemuan', lessons_passed: 'Pertemuan lulus', minutes_studied: 'Lama belajar (menit)',
  company: 'Tempat', started: 'Mulai', ended: 'Selesai',
  headline: 'Pekerjaan', greeting: 'Sapaan', favorite: 'Favorit', intro: 'Perkenalan', about_md: 'Tentang', skills: 'Keahlian', links: 'Link', photo_id: 'Foto', birth_date: 'Tanggal lahir', passport_badge: 'Label foto paspor', passport_shows: 'Yang tampil di paspor',
  nickname: 'Julukan', level: 'Level', reason: 'Alasan',
  price: 'Harga', saved: 'Tabungan', target_at: 'Target beli', is_public: 'Tampil di Mading', bought: 'Sudah terbeli',
  kind: 'Jenis', starts_on: 'Mulai', ends_on: 'Selesai', start_time: 'Jam', note: 'Keterangan', body: 'Isi', styles: 'Format tulisan', reply: 'Balasan', pokemon: 'Pokémon', reply_pokemon: 'Pokémon di balasan', gender: 'Gender', image: 'Gambar', image_replaced: 'Gambar',
};
/** Nilainya tidak berguna dibaca (id gambar, posisi huruf) atau sengaja tidak dicatat (tanggal lahir). */
const silent = new Set(['styles', 'cover_id', 'photo_id', 'birth_date', 'image_replaced']);

/** Perubahan tanpa akun admin datang dari pengunjung Mading, percobaan login, atau perintah di server. */
export const actorOf = ({ actor, type, action }: Pick<Activity, 'actor' | 'type' | 'action'>) =>
  actor ?? (type === 'board_note' || type === 'feedback' || action === 'login_failed' ? 'Pengunjung' : 'Sistem');

function show(value: unknown): string {
  if (value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) return 'kosong';
  if (typeof value === 'boolean') return value ? 'ya' : 'tidak';
  if (Array.isArray(value)) return value.map((item) => (item && typeof item === 'object' && 'label' in item ? `${item.label} (${(item as { url?: string }).url})` : String(item))).join(', ');
  if (typeof value === 'object') return 'length' in value ? `${Number(value.length).toLocaleString('id-ID')} karakter` : JSON.stringify(value);
  return String(value);
}

/** Isian yang benar-benar berubah. Log lama kadang mencatat isian yang nilainya tetap, jadi itu dilewati. */
export function changedFields({ action, old_values: before, new_values: after }: Pick<Activity, 'action' | 'old_values' | 'new_values'>) {
  if ((action !== 'updated' && action !== 'reviewed') || !before || !after) return [];
  return Object.keys(after)
    .filter((key) => (key !== 'styles' && silent.has(key)) || (key !== 'styles' && typeof after[key] === 'object') || JSON.stringify(before[key]) !== JSON.stringify(after[key]))
    .map((key) => ({ key, label: fields[key] ?? key, values: silent.has(key) ? null : { from: show(before[key]), to: show(after[key]) } }));
}
