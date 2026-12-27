import { expect, test } from '@playwright/test';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

test.use({ storageState: 'test-results/admin.json' });

test('menulis, menerbitkan, menarik, dan menghapus catatan', async ({ page, browser }, info) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const title = `Uji ${info.project.name} ${Date.now()}`;
  const visitor = await (await browser.newContext()).newPage();

  await page.goto('/admin');
  await page.getByRole('link', { name: 'Tulis catatan' }).click();
  await expect(page.getByRole('radio', { name: /Privat/ })).toBeChecked();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByText('Judul wajib diisi.')).toBeVisible();

  await page.getByLabel('Judul').fill(title);
  await page.getByRole('textbox', { name: 'Isi' }).fill('## Set\n\nIsi **tebal**.');
  await page.getByLabel('Kategori').selectOption('gym');
  await page.getByLabel('Tag').fill('uji, latihan');

  await page.getByRole('button', { name: 'Sisipkan gambar' }).click();
  const dialog = page.getByRole('dialog', { name: 'Sisipkan gambar' });
  await dialog.getByLabel('Berkas gambar').setInputFiles({ name: 'palsu.png', mimeType: 'image/png', buffer: Buffer.from('bukan gambar') });
  await dialog.getByLabel('Keterangan gambar').fill('Titik [merah]');
  await dialog.getByRole('button', { name: 'Unggah gambar' }).click();
  await expect(dialog.getByText(/harus JPEG, PNG, atau WebP/)).toBeVisible();
  await dialog.getByLabel('Berkas gambar').setInputFiles({ name: 'titik.png', mimeType: 'image/png', buffer: PNG });
  await dialog.getByRole('button', { name: 'Unggah gambar' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('textbox', { name: 'Isi' })).toHaveValue(/!\[Titik merah\]\(\/api\/v1\/media\/[0-9a-f-]{36}#1x1\)/);
  await page.getByRole('button', { name: 'Pratinjau' }).click();
  await expect(page.getByRole('heading', { name: 'Set', exact: true })).toBeVisible();
  await expect(page.getByAltText('Titik merah')).toBeVisible();

  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('status')).toHaveText('Tersimpan.');
  await expect(page).toHaveURL(/\/admin\/catatan\/[0-9a-f-]{36}/);
  const slug = title.toLowerCase().replaceAll(' ', '-');
  expect((await visitor.goto(`/catatan/${slug}`))!.status()).toBe(404);

  await page.getByRole('radio', { name: /Publik/ }).check();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('link', { name: 'Buka di website' })).toHaveAttribute('href', `/catatan/${slug}`);
  expect((await visitor.goto(`/catatan/${slug}`))!.status()).toBe(200);
  await expect(visitor.getByRole('heading', { level: 1 })).toHaveText(title);
  await expect(visitor.getByAltText('Titik merah')).toHaveJSProperty('naturalWidth', 1);

  await page.getByRole('radio', { name: /Privat/ }).check();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('link', { name: 'Buka di website' })).toBeHidden();
  expect((await visitor.goto(`/catatan/${slug}`))!.status()).toBe(404);
  expect(await (await visitor.request.get('/sitemap.xml')).text()).not.toContain(slug);

  await page.getByLabel('Cuplikan').fill('belum disimpan');
  await page.getByRole('link', { name: 'Admin' }).click();
  const leave = page.getByRole('dialog', { name: 'Perubahan belum disimpan' });
  await expect(leave).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(leave).toBeHidden();
  await expect(page.getByLabel('Cuplikan')).toHaveValue('belum disimpan');

  await page.getByRole('button', { name: 'Hapus', exact: true }).click();
  await page.getByRole('button', { name: 'Batal' }).click();
  await page.getByRole('button', { name: 'Hapus', exact: true }).click();
  await page.getByRole('button', { name: 'Hapus catatan' }).click();
  await expect(page).toHaveURL('/admin');
  await expect(page.getByRole('link', { name: title })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('memperingatkan saat catatan berubah di tab lain dan saat sesi habis', async ({ page }, info) => {
  const title = `Bentrok ${info.project.name} ${Date.now()}`;
  await page.goto('/admin/catatan/baru');
  await page.getByLabel('Judul').fill(title);
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page).toHaveURL(/tersimpan/);
  const other = await page.context().newPage();
  await other.goto(page.url());
  await other.getByLabel('Cuplikan').fill('dari tab lain');
  await other.getByRole('button', { name: 'Simpan' }).click();
  await expect(other.getByRole('status')).toHaveText('Tersimpan.');
  await page.getByLabel('Cuplikan').fill('dari tab ini');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('alert')).toContainText('tab atau perangkat lain');
  await other.getByRole('button', { name: 'Hapus', exact: true }).click();
  await other.getByRole('button', { name: 'Hapus catatan' }).click();
  await expect(other).toHaveURL('/admin');
  await page.context().clearCookies();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('alert')).toContainText('Sesimu habis');
  await expect(page.getByLabel('Cuplikan')).toHaveValue('dari tab ini');
});

test('menyaring daftar admin', async ({ page }) => {
  await page.goto('/admin');
  await page.getByRole('link', { name: 'Draft', exact: true }).click();
  await expect(page).toHaveURL('/admin?status=draft');
  await expect(page.getByRole('link', { name: 'Draft', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Semua' })).not.toHaveAttribute('aria-current', 'page');
  await page.getByRole('searchbox').fill('tidakadakata');
  await page.getByRole('button', { name: 'Cari' }).click();
  await expect(page.getByText('Tidak ada catatan yang cocok.')).toBeVisible();
});
