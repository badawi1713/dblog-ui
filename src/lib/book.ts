/** Dibulatkan ke bawah, supaya 100% hanya muncul saat bukunya benar-benar selesai. */
export const bookPercent = (read: number, pages: number) => Math.min(100, Math.floor((read / pages) * 100));

/** Halaman yang sudah dibaca di luar catatan yang sedang diedit. Halaman catatan itu sendiri sudah termasuk di total bukunya. */
export const readElsewhere = (book: { id: string; read: number }, saved: { book: { id: string } | null; pages_read: number | null } | null) =>
  book.read - (saved?.book?.id === book.id ? saved.pages_read ?? 0 : 0);
