import { expect, test } from '@playwright/test';

test('membuka catatan dari beranda, tag, dan arsip', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.getByRole('link', { name: 'Contoh: latihan garis lengkung' }).click();
  await expect(page).toHaveURL('/catatan/contoh-latihan-garis-lengkung');
  await expect(page).toHaveTitle(/^Contoh: latihan garis lengkung/);
  await page.getByRole('link', { name: 'tinta' }).click();
  await expect(page).toHaveURL('/arsip?tag=tinta');
  await expect(page.getByRole('status')).toHaveText('1 catatan');
  await page.getByRole('link', { name: 'Hapus saringan' }).click();
  await expect(page).toHaveURL('/arsip');
  await page.getByRole('link', { name: 'Gym', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Gym', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Kode', exact: true })).not.toHaveAttribute('aria-current');
  await page.getByLabel('Cari catatan').fill('deadlift');
  await page.getByRole('button', { name: 'Cari' }).click();
  await expect(page.getByRole('link', { name: 'Contoh: deadlift ringan' })).toBeVisible();
  await page.getByText('Saring menurut bulan atau tag').click();
  await page.getByRole('link', { name: 'Desember 2026' }).click();
  await expect(page).toHaveURL('/arsip?bulan=2026-12');
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Tentang' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tentang' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('mengingat pilihan tema setelah dimuat ulang', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const paper = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  expect(await paper()).toBe('oklch(0.958 0.024 90)');
  await page.getByRole('button', { name: 'Ganti tema terang atau gelap' }).click();
  expect(await paper()).toBe('oklch(0.2 0.026 155)');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'gelap');
});

test('bisa dipakai dengan keyboard', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Langsung ke isi' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#isi')).toBeFocused();
});

test('menjawab 404 untuk catatan dan halaman yang tidak ada', async ({ page }) => {
  expect((await page.goto('/catatan/tidak-ada'))!.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Buka arsip' })).toBeVisible();
  expect((await page.goto('/ngawur'))!.status()).toBe(404);
});

test('tidak menaruh isi admin di HTML dari server', async ({ request }) => {
  const html = await (await request.get('/admin')).text();
  expect(html).toContain('noindex, nofollow');
  expect(html).not.toContain('Tulis catatan');
});

test('kalender di beranda membuka catatan hari itu', async ({ page }) => {
  await page.goto('/');
  const calendar = page.getByRole('table');
  await expect(calendar.getByRole('columnheader')).toHaveCount(7);
  const day = calendar.getByRole('link').first();
  const number = (await day.getAttribute('aria-label'))?.match(/No\. \d+/)?.[0];
  expect(number).toBeTruthy();
  await day.click();
  await expect(page).toHaveURL(/\/catatan\//);
  await expect(page.locator('article header')).toContainText(number!);
});
