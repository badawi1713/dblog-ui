const parents = [
  { form: /^\/admin\/catatan\/[^/]+/, to: '/admin', label: 'Catatan' },
  { form: /^\/admin\/proyek\/[^/]+/, to: '/admin/proyek', label: 'Proyek' },
  // Profil langsung berupa form, jadi ikut aturan halaman edit.
  { form: /^\/admin\/profil/, to: '/admin', label: 'Catatan' },
] as const;

/** Halaman daftar di atas sebuah form admin. Null kalau halamannya bukan form. */
export const backTarget = (pathname: string) => parents.find(({ form }) => form.test(pathname)) ?? null;
