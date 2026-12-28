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
  // Form pendek terbuka selebar layar di atas daftarnya, dan tombol Kembali di HP menutupnya.
  const form = page.getByRole('dialog', { name: 'Edit kategori' });
  await expect(form.getByRole('button', { name: 'Simpan' })).toBeInViewport();
  await expect.poll(async () => (await form.boundingBox())!.width).toBe(page.viewportSize()!.width);
  await page.goBack();
  await expect(form).toBeHidden();
  await expect(page).toHaveURL('/admin/kategori');

  // Form panjang tetap halaman sendiri, dengan jalan kembali di atas.
  await page.goto('/admin/proyek/baru');
  await expect(page.getByRole('button', { name: 'Simpan' })).toBeInViewport();
  await expect(nav).toHaveCount(0);
  await page.getByRole('banner').getByRole('link', { name: 'Proyek' }).click();
  await expect(page).toHaveURL('/admin/proyek');
});

for (const width of [320, 390, 768, 1023, 1024, 1280]) {
  test(`admin tidak bergeser ke samping di lebar ${width}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'lebarnya diatur sendiri');
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['', '/kategori', '/proyek', '/pengalaman', '/pengalaman/baru', '/tim', '/mading', '/mading/kalender', '/mading/kalender/baru', '/mading/saran', '/aktivitas', '/profil', '/catatan/baru']) {
      await page.goto(`/admin${path}`);
      await expect(page.getByRole('heading', { level: path.endsWith('/baru') && path !== '/catatan/baru' ? 2 : 1 }).last(), path).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
    }
  });
}

test('tabel lebar di isi Log digeser, bukan dipersempit', async ({ page }, info) => {
  test.skip(info.project.name !== 'hp', 'hanya untuk layar HP');
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Markdown', exact: true }).click();
  await page.getByRole('textbox', { name: 'Isi' }).fill('| Pokémon | Item | Nature | Stat point |\n| --- | --- | --- | --- |\n| Annihilape | Leftovers | Adamant | 2 HP, 32 Attack, 32 Speed |');
  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  const table = page.getByRole('region', { name: 'Tabel' });
  const last = table.getByRole('cell').last();
  // Satu baris tulisan saja.
  expect((await last.boundingBox())!.height).toBeLessThan(50);
  await table.evaluate((box) => { box.scrollLeft = box.scrollWidth; });
  await expect(last).toBeInViewport({ ratio: 0.9 });
  await expect(table.getByRole('cell', { name: 'Annihilape' })).toBeInViewport({ ratio: 0.9 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
