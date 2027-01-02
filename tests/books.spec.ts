import { expect, test } from '@playwright/test';

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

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
  await dialog.getByLabel('Tahun rilis').fill('2005');
  await dialog.getByLabel('Sinopsis').fill('Sepuluh anak di Belitung.');
  await dialog.getByRole('button', { name: 'Pilih sampul' }).click();
  const upload = page.getByRole('dialog', { name: 'Sampul buku' });
  await upload.getByLabel('File gambar').setInputFiles({ name: 'sampul.png', mimeType: 'image/png', buffer: PNG });
  await upload.getByLabel('Keterangan gambar').fill('Sampul uji');
  await upload.getByRole('button', { name: 'Upload gambar' }).click();
  await expect(upload).toBeHidden();
  // Isian bukunya tetap ada setelah dialog gambar tertutup.
  await expect(dialog.getByLabel('Judul buku')).toHaveValue(book);
  await expect(dialog.getByAltText('Sampul uji')).toBeVisible();
  await dialog.getByRole('button', { name: 'Simpan buku' }).click();
  await expect(dialog).toBeHidden();

  // Judul catatannya terisi sendiri, dan progresnya ikut berubah saat mengetik.
  await expect(page.getByRole('textbox', { name: 'Judul' })).toHaveValue(`Baca ${book}`);
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page.getByText('Isi dulu berapa halaman yang dibaca.')).toBeVisible();
  await page.getByLabel('Halaman yang dibaca').fill('50');
  await expect(page.getByText('50 dari 200 halaman, 25%')).toBeVisible();
  await page.getByLabel('Lama membaca (menit)').fill('75');
  await expect(page.getByText('Sama dengan 1 jam 15 menit.')).toBeVisible();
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
  await page.getByLabel('Lama membaca (menit)').fill('45');
  await page.getByRole('radio', { name: /Publik/ }).check();
  await page.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Buka di Website' })).toBeVisible();
  await page.goto((await page.getByRole('link', { name: 'Buka di Website' }).getAttribute('href'))!);
  const section = page.getByRole('region', { name: 'Buku yang dibaca' });
  await expect(section).toContainText(book);
  await expect(section).toContainText('80 dari 200 halaman, 40%');
  await expect(section).toContainText('Total membaca 2 jam');
  await expect(page.locator('article header')).toContainText('45 menit');
  await expect(section).toContainText('2005');
  await expect(section).toContainText('Sepuluh anak di Belitung.');
  await expect(section.getByAltText('Sampul uji')).toHaveJSProperty('naturalWidth', 1);

  await page.goto('/admin/buku', { waitUntil: 'networkidle' });
  await expect(page.getByRole('listitem').filter({ hasText: book })).toContainText('2 catatan');
  await page.getByRole('link', { name: book, exact: true }).click();
  const edit = page.getByRole('dialog', { name: 'Edit buku' });
  await expect(edit.getByLabel('Sinopsis')).toHaveValue('Sepuluh anak di Belitung.');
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

test('menu admin tetap satu baris di laptop kecil', async ({ page, isMobile }) => {
  test.skip(isMobile, 'di HP menunya ada di bawah');
  for (const width of [1024, 1100, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/admin/buku', { waitUntil: 'networkidle' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width);
    for (const link of await page.locator('header').getByRole('link').all()) expect((await link.boundingBox())!.height, `${await link.innerText()} ${width}px`).toBeLessThan(50);
  }
});

test('Kategori, Buku, dan Mata kuliah ada di menu Master', async ({ page, isMobile }) => {
  await page.goto('/admin', { waitUntil: 'networkidle' });
  if (isMobile) {
    await page.getByRole('button', { name: 'Lainnya' }).click();
    const list = page.getByRole('dialog', { name: 'Menu Lainnya' }).getByRole('list', { name: 'Master' });
    await expect(list.getByRole('link')).toHaveText(['Kategori', 'Buku', 'Mata kuliah']);
    await list.getByRole('link', { name: 'Buku' }).click();
  } else {
    const button = page.getByRole('navigation', { name: 'Admin' }).getByRole('button', { name: 'Master' });
    await button.focus();
    await page.keyboard.press('Enter');
    const panel = page.getByRole('group', { name: 'Master' });
    await expect(panel.getByRole('link')).toHaveText(['Kategori', 'Buku', 'Mata kuliah']);
    await panel.getByRole('link', { name: 'Buku' }).click();
    // Panelnya tertutup walau menunya tetap ada di halaman berikutnya.
    await page.mouse.move(600, 700);
    await expect(panel).toBeHidden();
  }
  await expect(page).toHaveURL('/admin/buku');
});

test('bacaan dicatat lewat form pendek dari daftar buku', async ({ page, request }, info) => {
  const title = `Buku kilat ${info.project.name} ${Date.now()}`;
  const book = (await (await request.post('/api/v1/admin/books', { headers: { Origin: new URL(info.project.use.baseURL!).origin }, data: { title, pages: 100 } })).json()).data;
  await page.goto('/admin/buku', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: `Catat bacaan ${title}` }).click();
  await expect(page).toHaveURL(`/admin/buku/catat/${book.id}`);
  const form = page.getByRole('dialog', { name: 'Catat bacaan' });
  await form.getByRole('button', { name: 'Simpan' }).click();
  await expect(form.getByText('Isi dulu berapa halaman yang dibaca.')).toBeVisible();
  await expect(form.getByLabel('Halaman yang dibaca')).toBeFocused();
  await form.getByLabel('Halaman yang dibaca').fill('100');
  await expect(form.getByText('100 dari 100 halaman, selesai')).toBeVisible();
  await form.getByLabel('Lama membaca (menit)').fill('90');
  await form.getByLabel('Kesan').fill('Tamat juga.');
  await form.getByRole('radio', { name: /Publik/ }).check();
  await form.getByRole('button', { name: 'Simpan' }).click();
  await expect(form).toBeHidden();
  await expect(page.getByRole('status').filter({ hasText: 'Tercatat: 100 halaman' })).toBeVisible();
  const row = page.getByRole('listitem').filter({ hasText: title });
  await expect(row).toContainText('Total membaca 1 jam 30 menit');
  // Buku yang selesai tidak menawarkan catatan baru.
  await expect(row.getByRole('link', { name: /Catat bacaan/ })).toHaveCount(0);
  await page.goto(`/catatan/baca-${title.toLowerCase().replaceAll(' ', '-')}`);
  await expect(page.locator('article')).toContainText('Tamat juga.');
});
