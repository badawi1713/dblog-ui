/** Isi halaman error. Ditentukan dari status saja, karena pesan aslinya bisa memuat rincian teknis. */
export interface ErrorState {
  /** Angka besar di atas judul. Kosong kalau tidak ada kode yang berarti untuk pengunjung. */
  code: string;
  title: string;
  text: string;
  action: 'ulang' | 'muat-ulang' | 'login';
}

const statusOf = (error: unknown): number | undefined => {
  const status = (error as { status?: unknown } | null | undefined)?.status;
  return typeof status === 'number' ? status : undefined;
};

export function errorState(error: unknown): ErrorState {
  // File lama hilang setelah deploy, jadi tab yang sudah terbuka perlu mengambil versi barunya.
  if (error instanceof Error && /dynamically imported module|importing a module script/i.test(error.message)) {
    return { code: '', title: 'Ada versi baru', text: 'Websitenya baru diperbarui saat kamu buka. Muat ulang halamannya buat lanjut.', action: 'muat-ulang' };
  }
  switch (statusOf(error)) {
    case 0: return { code: '', title: 'Nggak bisa nyambung', text: 'Cek internetmu, lalu coba lagi.', action: 'ulang' };
    case 401: return { code: '401', title: 'Login dulu, ya', text: 'Halaman ini khusus admin. Kalau tadi sudah login, berarti sesinya habis.', action: 'login' };
    case 403: return { code: '403', title: 'Kamu nggak punya akses ke sini', text: 'Muat ulang halamannya. Kalau masih sama, coba login lagi.', action: 'muat-ulang' };
    case 429: return { code: '429', title: 'Pelan-pelan dulu, ya', text: 'Permintaannya terlalu banyak dalam waktu singkat. Tunggu satu menit, lalu coba lagi.', action: 'ulang' };
    default: return { code: '500', title: 'Ada yang rusak di server', text: 'Ini bukan salahmu. Tunggu sebentar, lalu coba lagi.', action: 'ulang' };
  }
}

/** Tujuan setelah login. Hanya halaman admin di website ini, supaya tautan login tidak bisa mengarahkan orang ke situs lain. */
export const adminPath = (value: unknown): string | undefined =>
  typeof value === 'string' && /^\/admin(\/[\w-]+)*$/.test(value) && value !== '/admin/masuk' ? value : undefined;
