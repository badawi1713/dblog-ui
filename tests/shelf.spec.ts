import { expect, test } from '@playwright/test';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

test.use({ storageState: 'test-results/admin.json' });

test('rak buku memuat catatan publik per tahun, bisa disimpan dan dibagikan', async ({ page, request, baseURL }, info) => {
  const headers = { Origin: new URL(baseURL!).origin };
  const title = `Rak uji ${info.project.name} ${Date.now()}`;
  const post = async (path: string, data: object) => {
    const res = await page.request.post(`/api/v1/admin${path}`, { headers, data });
    expect(res.status(), await res.text()).toBe(201);
    return (await res.json()).data;
  };
  const upload = await page.request.post('/api/v1/admin/media', { headers, multipart: { alt: 'Sampul rak', file: { name: 'a.png', mimeType: 'image/png', buffer: PNG } } });
  const cover = (await upload.json()).data;
  const book = await post('/books', { title, pages: 100, author: 'Penulis Uji', cover_id: cover.id });
  const bare = await post('/books', { title: `${title} polos`, pages: 50 });
  const note = (book_id: string, pages_read: number, entry_date: string, body: object = {}) => post('/entries', { title: `Baca ${title}`, category: 'buku', status: 'publik', book_id, pages_read, entry_date, ...body });
  // Tahun yang jauh, supaya tidak tercampur data lain.
  const year = info.project.name === 'hp' ? 2011 : 2012;
  const minutes = async () => ((await (await request.get('/api/v1/bookshelf')).json()).data as { year: number; minutes: number }[]).find((one) => one.year === year)?.minutes ?? 0;
  // Data dari putaran sebelumnya bisa masih ada, jadi yang diperiksa selisihnya.
  const before = await minutes();
  await note(book.id, 60, `${year - 5}-05-01`);
  await note(book.id, 40, `${year}-02-01`, { minutes_read: 90 });
  await note(bare.id, 10, `${year}-01-01`, { minutes_read: 45 });
  await note(bare.id, 30, `${year}-03-01`, { status: 'privat', minutes_read: 600 });

  // 90 dan 45 menit. Catatan privat 600 menit tidak ikut.
  expect(await minutes() - before).toBe(135);

  await page.goto(`/rak?tahun=${year}`, { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Rak Buku ${year}`);
  const shelf = page.getByRole('list', { name: 'Buku di rak' }).getByRole('listitem');
  const mine = shelf.filter({ hasText: title });
  await expect(mine).toHaveCount(2);
  await expect(mine.first()).toContainText('40 halaman, selesai');
  await expect(mine.last()).toContainText('10 halaman, 20%');
  await expect(mine.getByAltText('Sampul rak')).toHaveJSProperty('naturalWidth', 1);
  await expect(page.getByRole('definition').last()).toHaveText(/^\d+ jam( \d+ menit)?$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  await page.getByRole('button', { name: 'Bagikan', exact: true }).click();
  const share = page.getByRole('dialog', { name: 'Bagikan Rak Buku' });
  await expect(share.getByRole('button', { name: 'Simpan Gambar' })).toBeEnabled();
  await page.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: () => false }); });
  // Latarnya benar-benar berwarna, bukan hitam karena warnanya gagal dibaca.
  expect(await share.locator('canvas').evaluate((el: HTMLCanvasElement) => [...el.getContext('2d')!.getImageData(5, 5, 1, 1).data])).toEqual([205, 185, 240, 255]);
  const download = page.waitForEvent('download');
  await share.getByRole('button', { name: 'Simpan Gambar' }).click();
  expect((await download).suggestedFilename()).toBe(`rak-buku-${year}.png`);

  const html = await (await request.get(`/rak?tahun=${year}`)).text();
  const tag = (property: string) => new RegExp(`property="${property}" content="([^"]*)"`).exec(html)![1]!.replaceAll('&amp;', '&');
  expect(tag('og:title')).toBe(`Rak Buku ${year}`);
  expect(tag('og:url')).toContain(`/rak?tahun=${year}`);
  const card = await request.get(tag('og:image'));
  expect([card.status(), card.headers()['content-type']]).toEqual([200, 'image/jpeg']);

  await share.getByRole('button', { name: 'Tutup dialog' }).click();
  await mine.first().getByRole('link').click();
  await expect(page).toHaveURL(/\/catatan\//);
  await page.getByRole('region', { name: 'Buku yang dibaca' }).getByRole('link', { name: 'Lihat rak buku' }).click();
  await expect(page).toHaveURL(`/rak?tahun=${year}`);
  await page.goto('/arsip?kategori=buku', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Lihat rak buku' }).click();
  await expect(page).toHaveURL('/rak');
});

test('rak kosong menjelaskan keadaannya', async ({ page }) => {
  await page.route('**/api/v1/bookshelf', (route) => route.fulfill({ json: { data: [] } }));
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.evaluate(() => { history.pushState(null, '', '/rak'); dispatchEvent(new PopStateEvent('popstate')); });
  await expect(page.getByText('Raknya masih kosong.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Bagikan' })).toHaveCount(0);
});
