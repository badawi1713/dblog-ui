import { expect, test } from '@playwright/test';

const path = '/catatan/contoh-deadlift-ringan';

test('membagikan link catatan', async ({ page, context }, info) => {
  const phone = info.project.name === 'hp';
  await page.addInitScript(() => { navigator.share = async (data) => { (window as unknown as { shared: unknown }).shared = data; }; });
  if (!phone) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`${path}?dari=uji#isi`, { waitUntil: 'networkidle' });
  const title = await page.getByRole('heading', { level: 1 }).innerText();
  const url = new URL(path, page.url()).href;
  await page.getByRole('button', { name: 'Bagikan' }).click();
  if (phone) {
    // Menu berbagi bawaan HP, dan tidak ada yang disalin diam-diam.
    expect(await page.evaluate(() => (window as unknown as { shared: unknown }).shared)).toEqual({ title, url });
    await expect(page.getByRole('button', { name: 'Bagikan' })).toBeVisible();
  } else {
    await expect(page.getByRole('button', { name: 'Link disalin' })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(url);
    await expect(page.getByRole('button', { name: 'Bagikan' })).toBeVisible();
  }
});

test('ada kabar kalau link tidak bisa disalin', async ({ page }, info) => {
  test.skip(info.project.name === 'hp', 'di HP memakai menu berbagi');
  await page.addInitScript(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('ditolak')); });
  await page.goto(path, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Bagikan' }).click();
  await expect(page.getByText('Belum bisa disalin.')).toBeVisible();
});

test('link catatan punya gambar pratinjau', async ({ page, request }) => {
  await page.goto(path);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  const image = await page.locator('meta[property="og:image"]').getAttribute('content');
  expect(image).toContain('/api/v1/entries/contoh-deadlift-ringan/card?v=');
  const res = await request.get(image!);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toBe('image/jpeg');
});

test('Mading punya gambar pratinjau, dan target yang tidak ada tetap membuka Mading', async ({ request }) => {
  const html = await (await request.get('/mading?target=0190c3e2-7b1a-7c4e-9a51-3f2d8e6b1a00')).text();
  expect(html).toContain('property="og:title" content="Mading"');
  const image = /property="og:image" content="([^"]*)"/.exec(html)![1]!;
  const res = await request.get(image);
  expect([res.status(), res.headers()['content-type']]).toEqual([200, 'image/jpeg']);
});
