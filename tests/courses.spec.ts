import { expect, test } from '@playwright/test';

test.use({ storageState: 'test-results/admin.json' });

test.beforeEach(async ({ request }) => {
  const slugs = (await (await request.get('/api/v1/categories')).json()).data.map(({ slug }: { slug: string }) => slug);
  test.skip(!slugs.includes('belajar'), 'butuh kategori Belajar');
});

test('mata kuliah dibuat sekali, lalu pertemuan dan waktunya dijumlah dari tiap catatan', async ({ page }, info) => {
  const course = `Kuliah uji ${info.project.name} ${Date.now()}`;
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByLabel('Kategori').selectOption('belajar');
  await page.getByRole('button', { name: 'Tambah mata kuliah' }).click();
  const dialog = page.getByRole('dialog', { name: 'Mata kuliah baru' });
  await dialog.getByRole('button', { name: 'Simpan mata kuliah' }).click();
  await expect(dialog.getByText('Nama mata kuliahnya belum diisi.')).toBeVisible();
  await dialog.getByLabel('Nama mata kuliah').fill(course);
  await dialog.getByLabel('Jumlah pertemuan').fill('16');
  await dialog.getByRole('button', { name: 'Simpan mata kuliah' }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole('textbox', { name: 'Judul' }).fill(`${course} satu`);
  await page.getByLabel('Lama belajar (menit)').fill('39');
  await page.getByLabel('Pertemuan yang lulus').fill('1');
  await expect(page.getByText('1 dari 16 pertemuan, 6%')).toBeVisible();
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/catatan\/[0-9a-f-]{36}/);
  await expect(page.getByLabel('Lama belajar (menit)')).toHaveValue('39');
  await expect(page.getByText('1 dari 16 pertemuan, 6%')).toBeVisible();
  // Tombolnya aktif lagi setelah editor untuk alamat barunya terpasang.
  await expect(page.getByRole('button', { name: 'Simpan', exact: true })).toBeEnabled();
  // Menyimpan ulang tanpa memuat halaman tidak boleh menggeser progresnya.
  for (const [lessons, shown] of [['2', '2 dari 16 pertemuan, 12%'], ['1', '1 dari 16 pertemuan, 6%']] as const) {
    await page.getByLabel('Pertemuan yang lulus').fill(lessons);
    await page.getByRole('button', { name: 'Simpan', exact: true }).click();
    await expect(page.locator('.save-bar').getByRole('status')).toHaveText('Tersimpan.');
    await expect(page.getByText(shown)).toBeVisible();
  }

  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByRole('textbox', { name: 'Judul' }).fill(`${course} dua`);
  await page.getByLabel('Kategori').selectOption('belajar');
  await page.getByLabel('Mata kuliah', { exact: true }).selectOption({ label: course });
  await page.getByLabel('Pertemuan yang lulus').fill('16');
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page.getByText('Sisanya tinggal 15 pertemuan.')).toBeVisible();
  await page.getByLabel('Pertemuan yang lulus').fill('1');
  await page.getByLabel('Lama belajar (menit)').fill('90');
  await expect(page.getByText('Sama dengan 1 jam 30 menit.')).toBeVisible();
  await page.getByRole('radio', { name: /Publik/ }).check();
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await page.goto((await page.getByRole('link', { name: 'Buka di Website' }).getAttribute('href'))!);
  const section = page.getByRole('region', { name: 'Mata kuliah' });
  await expect(section).toContainText(course);
  await expect(section).toContainText('2 dari 16 pertemuan, 12%');
  await expect(section).toContainText('Total belajar 2 jam 9 menit');
  await expect(page.locator('article header')).toContainText('1 jam 30 menit');

  await page.goto('/admin/kuliah', { waitUntil: 'networkidle' });
  const row = page.getByRole('listitem').filter({ hasText: course });
  await expect(row).toContainText('2 catatan');
  await page.getByRole('link', { name: course }).click();
  const edit = page.getByRole('dialog', { name: 'Edit mata kuliah' });
  await edit.getByLabel('Jumlah pertemuan').fill('1');
  await edit.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(edit.getByText(/sudah lulus 2 pertemuan/)).toBeVisible();
  // Tanpa jumlah tetap, persennya hilang dan total waktunya tetap ada.
  await edit.getByLabel('Jumlah pertemuan').fill('');
  await edit.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(row).toContainText('2 pertemuan lulus');
  await expect(row).toContainText('Total belajar 2 jam 9 menit');
  await expect(row).not.toContainText('%');
});

test('pindah kategori melepas mata kuliahnya, dan formnya muat di semua lebar layar', async ({ page, request }, info) => {
  const name = `Lepas uji ${info.project.name} ${Date.now()}`;
  const course = (await (await request.post('/api/v1/admin/courses', { headers: { Origin: new URL(info.project.use.baseURL!).origin }, data: { name } })).json()).data;
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByRole('textbox', { name: 'Judul' }).fill(name);
  await page.getByLabel('Kategori').selectOption('belajar');
  await page.getByLabel('Mata kuliah', { exact: true }).selectOption(course.id);
  await page.getByLabel('Lama belajar (menit)').fill('20');
  for (const width of [320, 390, 768, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width);
  }
  await page.getByLabel('Kategori').selectOption('buku');
  await expect(page.getByLabel('Lama belajar (menit)')).toHaveCount(0);
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/catatan\/[0-9a-f-]{36}/);
  const saved = (await (await request.get(`/api/v1/admin/courses/${course.id}`)).json()).data;
  expect(saved).toMatchObject({ entry_count: 0, minutes: 0 });
});
