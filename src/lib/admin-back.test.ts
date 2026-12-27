import { expect, test } from 'vitest';
import { backTarget } from './admin-back';

test('hanya halaman form yang punya jalan kembali', () => {
  for (const path of ['/admin', '/admin/kategori', '/admin/kategori/', '/admin/mading', '/admin/mading/kalender', '/admin/aktivitas']) expect(backTarget(path), path).toBeNull();
  expect(backTarget('/admin/catatan/baru')?.to).toBe('/admin');
  expect(backTarget('/admin/mading/kalender/abc')?.to).toBe('/admin/mading/kalender');
  expect(backTarget('/admin/profil')?.to).toBe('/admin');
});
