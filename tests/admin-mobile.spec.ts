import { expect, test } from '@playwright/test';

test.use({ storageState: 'test-results/admin.json' });

test('admin di HP: menu bawah, menu lainnya, dan halaman edit', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 1024, 'khusus layar kecil');
  await page.goto('/admin', { waitUntil: 'networkidle' });
  const nav = page.getByRole('navigation', { name: 'Admin' });
  await expect(nav.getByRole('link', { name: 'Catatan' })).toHaveAttribute('aria-current', 'page');

  // Baris terakhir tidak tertutup menu.
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  const last = (await page.locator('main > :last-child').boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual((await nav.boundingBox())!.y);

  await nav.getByRole('button', { name: 'Lainnya' }).click();
  const more = page.getByRole('dialog', { name: 'Menu Lainnya' });
  await expect(more.getByRole('button', { name: 'Keluar' })).toBeVisible();
  await more.getByRole('link', { name: 'Kategori' }).click();
  await expect(page).toHaveURL('/admin/kategori');
  await expect(more).toBeHidden();

  await page.getByRole('main').getByRole('listitem').first().getByRole('link').click();
  await expect(page.getByRole('button', { name: 'Simpan' })).toBeInViewport();
  await expect(nav).toHaveCount(0);
  await page.getByRole('banner').getByRole('link', { name: 'Kategori' }).click();
  await expect(page).toHaveURL('/admin/kategori');
});

for (const width of [320, 390, 768, 1023, 1024, 1280]) {
  test(`admin tidak bergeser ke samping di lebar ${width}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'lebarnya diatur sendiri');
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['', '/kategori', '/proyek', '/pengalaman', '/mading', '/mading/kalender', '/mading/saran', '/aktivitas', '/profil', '/catatan/baru']) {
      await page.goto(`/admin${path}`);
      await expect(page.getByRole('heading', { level: 1 }), path).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
    }
  });
}
