import { type Browser, expect, type Page, test } from '@playwright/test';

const admin = 'test-results/admin.json';
const randomIp = () => `10.${[1, 2, 3].map(() => 1 + Math.floor(Math.random() * 250)).join('.')}`;
/** Tiap pengunjung memakai alamat sendiri, karena jatahnya satu catatan per alamat per hari. */
const visitorPage = async (browser: Browser, ip = randomIp()) => (await browser.newContext({ extraHTTPHeaders: { 'X-Forwarded-For': ip } })).newPage();
const noteOf = (page: Page, text: string) => page.locator('main li').filter({ has: page.getByRole('article') }).filter({ hasText: text });

test('catatan pengunjung direview, dibalas, diedit, lalu dihapus', async ({ browser }, info) => {
  const ip = randomIp();
  const visitor = await visitorPage(browser, ip);
  const errors: string[] = [];
  visitor.on('pageerror', (e) => errors.push(e.message));
  const text = `Uji ${info.project.name} ${Date.now()} <iframe src="/"></iframe>`;

  await visitor.goto('/mading', { waitUntil: 'networkidle' });
  await visitor.getByRole('button', { name: 'Tempel Catatan' }).click();
  const form = visitor.getByRole('dialog', { name: 'Tempel Catatan' });
  await form.getByLabel('Catatan', { exact: true }).fill('mampir ke https://phishing.test');
  await form.getByRole('button', { name: 'Kirim' }).click();
  await expect(form.getByText('Link nggak bisa dipasang di papan ini.')).toBeVisible();
  await form.getByLabel('Catatan', { exact: true }).fill(text);
  await form.getByRole('radio', { name: 'Hijau' }).check();
  await form.getByLabel('Nama', { exact: true }).fill('Penguji');
  await form.getByRole('button', { name: 'Kirim' }).click();
  await expect(visitor.getByRole('status').filter({ hasText: 'Terkirim' })).toBeVisible();
  await expect(noteOf(visitor, text)).toContainText('Menunggu review');

  // Orang lain belum melihatnya, dan alamat yang sama tidak bisa menempel lagi.
  const other = await visitorPage(browser, ip);
  await other.goto('/mading', { waitUntil: 'networkidle' });
  await expect(noteOf(other, text)).toHaveCount(0);
  await other.getByRole('button', { name: 'Tempel Catatan' }).click();
  await other.getByRole('dialog').getByLabel('Catatan', { exact: true }).fill('Kedua');
  await other.getByRole('dialog').getByRole('button', { name: 'Kirim' }).click();
  await expect(other.getByText(/sudah ada satu catatan hari ini/)).toBeVisible();

  const owner = await (await browser.newContext({ storageState: admin })).newPage();
  await owner.goto('/admin/mading', { waitUntil: 'networkidle' });
  const queued = noteOf(owner, text);
  await expect(queued).toContainText(ip);
  await queued.getByLabel('Balasan emoji').fill('oke');
  await queued.getByRole('button', { name: 'Tampilkan' }).click();
  await expect(queued.getByText('Balasannya 1 sampai 3 emoji.')).toBeVisible();
  await queued.getByRole('button', { name: 'Balas dengan 🎉' }).click();
  await queued.getByRole('button', { name: 'Tampilkan' }).click();
  await expect(queued).toHaveCount(0);

  await other.reload();
  await expect(noteOf(other, text)).toContainText('🎉');
  await expect(noteOf(other, text)).toContainText('Direview');
  await expect(noteOf(other, text).getByRole('button', { name: 'Edit' })).toHaveCount(0);
  await expect(other.locator('main iframe')).toHaveCount(0);
  expect(await other.content()).not.toContain(ip);

  await visitor.reload({ waitUntil: 'networkidle' });
  await noteOf(visitor, text).getByRole('button', { name: 'Edit' }).click();
  await visitor.getByRole('dialog', { name: 'Edit Catatan' }).getByLabel('Catatan', { exact: true }).fill(`${text} baru`);
  await visitor.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click();
  await expect(noteOf(visitor, `${text} baru`)).toContainText('Menunggu review');
  await expect(noteOf(visitor, `${text} baru`)).toContainText('Diedit');
  await other.reload();
  await expect(noteOf(other, text)).toHaveCount(0);

  await owner.goto('/admin/mading', { waitUntil: 'networkidle' });
  await noteOf(owner, text).getByText('Riwayat dan alamat IP').click();
  await expect(noteOf(owner, text).locator('details li')).toHaveCount(3);

  await noteOf(visitor, text).getByRole('button', { name: 'Hapus' }).click();
  await visitor.getByRole('dialog').getByRole('button', { name: 'Hapus Catatan' }).click();
  await expect(noteOf(visitor, text)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('kalender memuat libur resmi dan acara dari admin', async ({ browser }, info) => {
  const title = `Acara ${info.project.name} ${Date.now()}`;
  const owner = await (await browser.newContext({ storageState: admin })).newPage();
  await owner.goto('/admin/mading/kalender/baru', { waitUntil: 'networkidle' });
  await owner.getByLabel('Nama acara').fill(title);
  await owner.getByLabel('Mulai').fill('2027-08-18');
  await owner.getByLabel('Selesai').fill('2027-08-01');
  await owner.getByRole('button', { name: 'Simpan' }).click();
  await expect(owner.getByText('Tanggal selesainya mendahului tanggal mulai.')).toBeVisible();
  await owner.getByLabel('Selesai').fill('2027-08-19');
  await owner.getByRole('button', { name: 'Simpan' }).click();
  await expect(owner.getByRole('status')).toHaveText('Tersimpan.');

  const page = await visitorPage(browser);
  await page.goto('/mading?bulan=2027-08');
  const calendar = page.getByRole('region', { name: /^Kalender/ });
  await expect(calendar.getByRole('cell', { name: /^17 ?, Proklamasi Kemerdekaan$/ })).toBeVisible();
  for (const day of [18, 19]) await expect(calendar.getByRole('cell', { name: new RegExp(`^${day} ?, .*${title}`) })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Acara Terdekat' })).toBeVisible();
  await calendar.getByRole('link', { name: 'Bulan berikutnya' }).click();
  await expect(calendar.getByRole('heading')).toHaveText('Kalender September 2027');
  await expect(calendar).toContainText('Nggak ada libur atau acara di bulan ini.');

  await owner.getByRole('button', { name: 'Hapus', exact: true }).click();
  await owner.getByRole('dialog').getByRole('button', { name: /^Hapus/ }).click();
  await expect(owner).toHaveURL('/admin/mading/kalender');
});

test('Mading muat di layar 320 piksel', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/mading');
  await expect(page.getByRole('heading', { level: 1, name: 'Mading' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
