import { expect, test } from '@playwright/test';

test.use({ storageState: 'test-results/admin.json' });

test('buku dibuat sekali, lalu halamannya dijumlah dari tiap catatan', async ({ page }, info) => {
  const book = `Buku uji ${info.project.name} ${Date.now()}`;
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByLabel('Kategori').selectOption('buku');
  await page.getByRole('button', { name: 'Tambah buku' }).click();
  const dialog = page.getByRole('dialog', { name: 'Buku baru' });
  await dialog.getByRole('button', { name: 'Simpan buku' }).click();
  await expect(dialog.getByText('Judul bukunya belum diisi.')).toBeVisible();
  await dialog.getByLabel('Judul buku').fill(book);
  await dialog.getByLabel('Jumlah halaman').fill('200');
  await dialog.getByRole('button', { name: 'Simpan buku' }).click();
  await expect(dialog).toBeHidden();

  // Judul catatannya terisi sendiri, dan progresnya ikut berubah saat mengetik.
  await expect(page.getByRole('textbox', { name: 'Judul' })).toHaveValue(`Baca ${book}`);
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page.getByText('Isi dulu berapa halaman yang dibaca.')).toBeVisible();
  await page.getByLabel('Halaman yang dibaca').fill('50');
  await expect(page.getByText('50 dari 200 halaman, 25%')).toBeVisible();
  await page.getByRole('radio', { name: /Publik/ }).check();
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/catatan\/[0-9a-f-]{36}/);
  await expect(page.getByText('50 dari 200 halaman, 25%')).toBeVisible();

  // Hari berikutnya cukup memilih bukunya. Judul yang ditulis sendiri tidak ditimpa.
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByRole('textbox', { name: 'Judul' }).fill(`Lanjut ${book}`);
  await page.getByLabel('Kategori').selectOption('buku');
  await page.getByLabel('Buku', { exact: true }).selectOption({ label: book });
  await expect(page.getByRole('textbox', { name: 'Judul' })).toHaveValue(`Lanjut ${book}`);
  await page.getByLabel('Halaman yang dibaca').fill('151');
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page.getByText('Sisanya tinggal 150 halaman.')).toBeVisible();
  await page.getByLabel('Halaman yang dibaca').fill('30');
  await page.getByRole('radio', { name: /Publik/ }).check();
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Buka di Website' })).toBeVisible();
  await page.goto((await page.getByRole('link', { name: 'Buka di Website' }).getAttribute('href'))!);
  const section = page.getByRole('region', { name: 'Buku yang dibaca' });
  await expect(section).toContainText(book);
  await expect(section).toContainText('80 dari 200 halaman, 40%');

  await page.goto('/admin/buku', { waitUntil: 'networkidle' });
  await expect(page.getByRole('listitem').filter({ hasText: book })).toContainText('2 catatan');
  await page.getByRole('link', { name: book }).click();
  const edit = page.getByRole('dialog', { name: 'Edit buku' });
  await edit.getByLabel('Jumlah halaman').fill('79');
  await edit.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(edit.getByText(/sudah dibaca 80 halaman/)).toBeVisible();
  await edit.getByLabel('Jumlah halaman').fill('80');
  await edit.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: book })).toContainText('80 dari 80 halaman, selesai');
});

test('form catatan muat di semua lebar layar, Tanggal dan Jam sebaris', async ({ page }) => {
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByLabel('Kategori').selectOption('buku');
  for (const width of [320, 375, 430, 640, 768, 1023, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width);
    const date = (await page.getByLabel('Tanggal').boundingBox())!;
    const time = (await page.getByLabel('Jam').boundingBox())!;
    expect(Math.abs(date.y - time.y), `${width}px`).toBeLessThan(1);
    expect(Math.abs(date.width - time.width), `${width}px`).toBeLessThan(1);
    expect(time.x + time.width, `${width}px`).toBeLessThanOrEqual(width);
    // Isinya tidak terpotong di dalam kotaknya.
    for (const field of ['Tanggal', 'Jam']) expect(await page.getByLabel(field).evaluate((el) => el.scrollWidth - el.clientWidth), `${field} ${width}px`).toBeLessThanOrEqual(0);
  }
});

test('beranda menampilkan enam ubin, sisanya di popover Lainnya', async ({ page, request }) => {
  const total = (await (await request.get('/api/v1/categories')).json()).data.length as number;
  test.skip(total <= 6, 'butuh lebih dari enam kategori');
  await page.goto('/', { waitUntil: 'networkidle' });
  const tiles = page.getByRole('list', { name: /per kategori$/ });
  await expect(tiles.locator('> li')).toHaveCount(6);
  const more = tiles.getByRole('button', { name: 'Kategori lainnya' });
  await more.click();
  const panel = page.getByRole('group', { name: 'Kategori lainnya' });
  await expect(panel.getByRole('link')).toHaveCount(total - 5);
  await expect(panel).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await more.click();
  await panel.getByRole('link').first().click();
  await expect(page).toHaveURL(/\/arsip\?kategori=/);
});
