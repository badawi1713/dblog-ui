import { expect, test } from '@playwright/test';

// Browser tes tidak punya telinga, jadi yang dihitung adalah suara yang benar-benar mulai diputar.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const played: number[] = [];
    Object.assign(window, { played });
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) { played.push(this.buffer!.duration); return start.apply(this, args); };
  });
});
const count = (page: import('@playwright/test').Page) => page.evaluate(() => (window as unknown as { played: number[] }).played.length);

test('tombol berbunyi, dan pilihan mati tetap diingat', async ({ page }) => {
  await page.goto('/mading', { waitUntil: 'networkidle' });
  expect(await count(page)).toBe(0);
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  await expect.poll(() => count(page)).toBe(1);
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Matikan suara' }).click();
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  await page.waitForTimeout(400);
  expect(await count(page)).toBe(0);
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Nyalakan suara' }).click();
  await expect.poll(() => count(page)).toBe(1);
});

test('menyimpan paspor berbunyi cekrek setelah gambarnya jadi', async ({ page }) => {
  const sounds: string[] = [];
  page.on('response', (r) => { if (r.url().includes('/suara/') && r.ok()) sounds.push(new URL(r.url()).pathname); });
  await page.goto('/profil', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Kustom Paspormu' }).click();
  // Belum ada nama, jadi belum ada gambar dan belum ada cekrek.
  await page.getByRole('button', { name: 'Simpan Gambar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Isi namamu dulu, ya.');
  expect(sounds).not.toContain('/suara/jepret.mp3');
  await page.getByRole('textbox', { name: 'Nama', exact: true }).fill('Uji Suara');
  await page.getByRole('button', { name: 'Simpan Gambar' }).click();
  await expect.poll(() => sounds).toContain('/suara/jepret.mp3');
});

test('halaman tetap jalan kalau berkas suaranya gagal dimuat', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/suara/*', (route) => route.abort());
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.waitForTimeout(300);
  expect(errors).toEqual([]);
});
