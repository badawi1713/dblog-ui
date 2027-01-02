import { expect, test } from 'vitest';
import { backTarget } from './admin-back';

test('hanya halaman form yang punya jalan kembali', () => {
  for (const path of ['/admin', '/admin/kategori', '/admin/kategori/', '/admin/mading', '/admin/mading/kalender', '/admin/aktivitas']) expect(backTarget(path), path).toBeNull();
  expect(backTarget('/admin/catatan/baru')?.to).toBe('/admin');
  expect(backTarget('/admin/proyek/abc')?.to).toBe('/admin/proyek');
  // Form pendek terbuka sebagai dialog di atas daftarnya, jadi menunya tetap ada.
  for (const path of ['/admin/kategori/abc', '/admin/buku/catat/abc', '/admin/pengalaman/baru', '/admin/tim/abc', '/admin/mading/kalender/abc']) expect(backTarget(path), path).toBeNull();
  expect(backTarget('/admin/profil')?.to).toBe('/admin');
});
