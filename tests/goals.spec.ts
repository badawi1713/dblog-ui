import { expect, test } from '@playwright/test';

test.use({ storageState: 'test-results/admin.json' });
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');

test('target beli dibuat di admin, ditabung, lalu tampil dan bisa dibagikan di Mading', async ({ page, request }, info) => {
  const name = `Kamera ${info.project.name} ${Date.now()}`;
  await page.goto('/admin/mading/target', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: /^Tambah/ }).click();
  const form = page.getByRole('dialog', { name: 'Target Baru' });
  await form.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(form.getByText('Nama barangnya belum diisi.')).toBeVisible();
  await expect(form.getByText('Harganya belum diisi.')).toBeVisible();
  await expect(form.getByText('Pilih tanggal dan jam targetnya.')).toBeVisible();
  await form.getByLabel('Nama barang').fill(name);
  await form.getByLabel('Harga (rupiah)').fill('18.000.000');
  await expect(form.getByText('Terbaca Rp18.000.000.')).toBeVisible();
  await form.getByLabel('Saldo awal (rupiah)').fill('4000000');
  await form.getByLabel('Target beli').fill('2090-06-01T10:30');
  await form.getByLabel('Link pembelian').fill('tokopedia.com/kamera');
  await form.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(form.getByText('Tulis alamat lengkap, misalnya https://contoh.com.')).toBeVisible();
  await form.getByLabel('Link pembelian').fill('https://www.tokopedia.com/toko/kamera');
  await form.getByRole('button', { name: 'Pilih gambar' }).click();
  const upload = page.getByRole('dialog', { name: 'Gambar barang' });
  await upload.getByLabel('File gambar').setInputFiles({ name: 'kamera.png', mimeType: 'image/png', buffer: png });
  await upload.getByLabel('Keterangan gambar').fill('Kamera');
  await upload.getByRole('button', { name: 'Upload gambar' }).click();
  await expect(form.getByRole('button', { name: 'Ganti gambar' })).toBeVisible();
  await form.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(form).toBeHidden();

  // Awalnya tertutup, karena isinya data keuangan.
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name })).toHaveCount(0);

  await page.goto('/admin/mading/target', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: `Tabungan ${name}` }).click();
  const savings = page.getByRole('dialog', { name: 'Tabungan' });
  await savings.getByLabel('Jumlah (rupiah)').fill('500.000');
  await expect(savings.getByText('Totalnya jadi Rp4.500.000.')).toBeVisible();
  await savings.getByRole('button', { name: 'Tambahkan' }).click();
  await expect(savings.getByRole('heading', { name: '1 kali nabung' })).toBeVisible();
  // Salah ketik, lalu dihapus lagi dari riwayatnya.
  await savings.getByLabel('Jumlah (rupiah)').fill('70000');
  await savings.getByRole('button', { name: 'Tambahkan' }).click();
  await expect(savings.getByRole('heading', { name: '2 kali nabung' })).toBeVisible();
  await savings.getByRole('button', { name: /^Hapus tabungan Rp70\.000/ }).click();
  await savings.getByRole('button', { name: 'Ya, hapus' }).click();
  await expect(savings.getByRole('heading', { name: '1 kali nabung' })).toBeVisible();
  await savings.getByRole('button', { name: 'Tutup dialog' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: name })).toContainText('Rp4.500.000 dari Rp18.000.000, 25%');
  await page.getByRole('link', { name, exact: true }).click();
  const edit = page.getByRole('dialog', { name: 'Edit Target' });
  await expect(edit.getByLabel('Target beli')).toHaveValue('2090-06-01T10:30');
  await edit.getByLabel(/Tampilkan di Mading/).check();
  await edit.getByRole('button', { name: 'Simpan', exact: true }).click();
  await expect(edit).toBeHidden();

  await page.goto('/mading', { waitUntil: 'networkidle' });
  const item = page.getByRole('region', { name: 'Target Beli' }).getByRole('listitem').filter({ hasText: name });
  await expect(item).toContainText('Rp4.500.000 dari Rp18.000.000');
  await expect(item).toContainText('25%');
  await expect(item.getByRole('link', { name: /^Lihat di tokopedia\.com/ })).toHaveAttribute('href', 'https://www.tokopedia.com/toko/kamera');
  await expect(item).toContainText('hari lagi');
  await expect(item).toContainText('Sudah 1 kali nabung, terakhir');
  await expect(item).toContainText('1 Jun 2090, 10.30 WIB');
  await expect(item.getByRole('list', { name: 'Saran menabung' }).getByRole('listitem')).toHaveText([/^Rp[\d.]+ per hari$/, /^Rp[\d.]+ per minggu$/, /^Rp[\d.]+ per bulan$/]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await item.getByRole('button', { name: `Bagikan ${name}` }).click();
  const share = page.getByRole('dialog', { name: 'Bagikan Target' });
  await expect(share.getByRole('button', { name: 'Simpan Gambar' })).toBeEnabled();
  // Menu Bagikan bawaan HP tidak bisa diklik dari tes, jadi dipaksa memakai unduhan.
  await page.evaluate(() => { Object.defineProperty(navigator, 'canShare', { value: () => false }); });
  // Latarnya benar-benar berwarna, bukan hitam karena warnanya gagal dibaca.
  expect(await share.locator('canvas').evaluate((el: HTMLCanvasElement) => [...el.getContext('2d')!.getImageData(5, 5, 1, 1).data])).toEqual([255, 199, 143, 255]);
  const download = page.waitForEvent('download');
  await share.getByRole('button', { name: 'Simpan Gambar' }).click();
  expect((await download).suggestedFilename()).toMatch(/^target-.*\.png$/);

  // Aplikasi chat hanya membaca HTML dari server, jadi yang diperiksa HTML-nya, bukan halaman yang sudah jalan.
  await page.evaluate(() => { navigator.clipboard.writeText = async (text) => { document.body.dataset.link = text; }; Object.defineProperty(navigator, 'share', { value: async ({ url }: ShareData) => { document.body.dataset.link = url; } }); });
  await share.getByRole('button', { name: 'Bagikan Link' }).click();
  await expect(page.locator('body')).toHaveAttribute('data-link', /\/mading\?target=[0-9a-f-]{36}$/);
  const link = (await page.locator('body').getAttribute('data-link'))!;
  const html = await (await request.get(link)).text();
  const tag = (property: string) => new RegExp(`property="${property}" content="([^"]*)"`).exec(html)![1]!.replaceAll('&amp;', '&');
  expect(tag('og:title')).toBe(`Target beli: ${name}`);
  expect(tag('og:url')).toBe(link);
  expect(tag('og:description')).toMatch(/^Tertabung Rp4\.500\.000 dari Rp18\.000\.000, 25%\. Nabung Rp[\d.]+ per hari atau Rp[\d.]+ per bulan/);
  const card = await request.get(tag('og:image'));
  expect([card.status(), card.headers()['content-type']]).toEqual([200, 'image/jpeg']);
  await page.goto(link, { waitUntil: 'networkidle' });
  await expect(item.getByRole('heading', { name })).toBeInViewport();
});
