const parents = [
  { form: /^\/admin\/catatan\/[^/]+/, to: '/admin', label: 'Catatan' },
  { form: /^\/admin\/kategori\/[^/]+/, to: '/admin/kategori', label: 'Kategori' },
  { form: /^\/admin\/proyek\/[^/]+/, to: '/admin/proyek', label: 'Proyek' },
  { form: /^\/admin\/pengalaman\/[^/]+/, to: '/admin/pengalaman', label: 'Pengalaman' },
  { form: /^\/admin\/mading\/kalender\/[^/]+/, to: '/admin/mading/kalender', label: 'Kalender' },
  // Profil langsung berupa form, jadi ikut aturan halaman edit.
  { form: /^\/admin\/profil/, to: '/admin', label: 'Catatan' },
] as const;

/** Halaman daftar di atas sebuah form admin. Null kalau halamannya bukan form. */
export const backTarget = (pathname: string) => parents.find(({ form }) => form.test(pathname)) ?? null;
