import { expect, test } from '@playwright/test';

test('tombol Kembali mengembalikan filter Log, atau ke daftar kalau dibuka langsung', async ({ page }) => {
  await page.goto('/arsip?kategori=gym', { waitUntil: 'networkidle' });
  const from = page.url();
  await page.locator('main a[href^="/catatan/"]').first().click();
  await expect(page).toHaveURL(/\/catatan\//);
  const entry = page.url();
  await page.getByRole('link', { name: 'Kembali', exact: true }).click();
  await expect(page).toHaveURL(from);

  // Dibuka langsung, jadi belum ada halaman website ini sebelumnya.
  await page.goto(entry, { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Kembali', exact: true }).click();
  await expect(page).toHaveURL('/arsip');
  await page.goto('/rekap/2026', { waitUntil: 'networkidle' });
  await expect(page.getByRole('link', { name: 'Kembali', exact: true })).toHaveAttribute('href', '/');
  await page.goto('/gym', { waitUntil: 'networkidle' });
  await expect(page.getByRole('link', { name: 'Kembali', exact: true })).toHaveAttribute('href', '/arsip');
});
