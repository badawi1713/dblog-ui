import { expect, test } from '@playwright/test';

test('galeri dibuka dari beranda dan disaring per kategori', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Lihat semua gambar' }).click();
  await expect(page).toHaveURL('/galeri');
  await expect(page.getByRole('heading', { level: 1, name: 'Galeri' })).toBeVisible();
  const images = page.getByRole('region', { name: 'Gambar' }).getByRole('listitem').filter({ has: page.getByRole('img') });
  const { data, meta } = await (await page.request.get('/api/v1/entries?gallery=true&per_page=24')).json() as { data: { title: string }[]; meta: { total: number } };
  await expect(page.getByRole('status').filter({ hasText: 'gambar' })).toHaveText(`${meta.total} gambar`);
  await expect(images).toHaveCount(data.length);
  await expect(images.first()).toContainText(data[0]!.title);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('galeri kategori tanpa gambar menjelaskan keadaannya', async ({ page }) => {
  await page.goto('/galeri?kategori=tidak-ada');
  await expect(page.getByText('Belum ada gambar di sini.')).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
});

test('saringan dan halaman galeri hanya menawarkan kategori yang masuk galeri', async ({ page }) => {
  const category = (slug: string, name: string, show_in_gallery: boolean) => ({ slug, name, icon: 'leaf', color: 'green', show_in_gallery });
  const all = [category('harian', 'Harian', true), category('cafe', 'Cafe', true), category('kode', 'Kode', false)];
  const asked: string[] = [];
  await page.route('**/api/v1/categories', (route) => route.fulfill({ json: { data: all } }));
  await page.route('**/api/v1/entries?*', (route) => {
    const url = new URL(route.request().url());
    // Kalender di halaman lain juga meminta catatan, jadi hanya permintaan galeri yang dicatat.
    if (url.searchParams.has('gallery')) asked.push(url.search);
    const now = Number(url.searchParams.get('page') ?? 1);
    return route.fulfill({ json: { data: [1, 2, 3].map((n) => ({ id: `${now}-${n}`, slug: `g-${now}-${n}`, title: `Gambar ${now}.${n}`, cover: { id: '0190c3e2-7b1a-7c4e-9a51-3f2d8e6b1a00', alt: `Foto ${n}`, width: 400, height: 300 } })), meta: { current_page: now, per_page: 24, total: 30, last_page: 2 } } });
  });
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.evaluate(() => { history.pushState(null, '', '/galeri'); dispatchEvent(new PopStateEvent('popstate')); });
  const filter = page.getByRole('navigation', { name: 'Kategori galeri' });
  await expect(filter.getByRole('link')).toHaveText(['Semua', 'Harian', 'Cafe']);
  await expect(filter.getByRole('link', { name: 'Semua' })).toHaveAttribute('aria-current', 'page');
  await filter.getByRole('link', { name: 'Cafe' }).click();
  await expect(page).toHaveURL('/galeri?kategori=cafe');
  await expect(filter.locator('[aria-current=page]')).toHaveText(['Cafe']);
  await page.getByRole('navigation', { name: 'Halaman, bawah' }).getByRole('link', { name: 'Halaman berikutnya' }).click();
  await expect(page.getByRole('heading', { name: 'Gambar 2.1' })).toBeVisible();
  await expect(filter.locator('[aria-current=page]')).toHaveText(['Cafe']);
  expect(asked.at(-1)).toContain('category=cafe');
  expect(asked.at(-1)).toContain('page=2');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
