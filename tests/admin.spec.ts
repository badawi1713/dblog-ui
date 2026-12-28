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
  await page.getByLabel('Kategori').selectOption('gym');
  await page.getByLabel('Kalori').fill('1210');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByText('Judulnya belum diisi.')).toBeVisible();

  await page.getByRole('textbox', { name: 'Judul' }).fill(title);
  await page.getByRole('button', { name: 'Markdown', exact: true }).click();
  await page.getByRole('textbox', { name: 'Isi' }).fill('## Set\n\nIsi **tebal**.');
  await page.getByLabel('Kategori').selectOption('gym');
  await page.getByLabel('Tag').fill('uji, latihan');

  await page.getByRole('button', { name: 'Sisipkan gambar' }).click();
  const dialog = page.getByRole('dialog', { name: 'Sisipkan gambar' });
  await dialog.getByLabel('File gambar').setInputFiles({ name: 'palsu.png', mimeType: 'image/png', buffer: Buffer.from('bukan gambar') });
  await dialog.getByLabel('Keterangan gambar').fill('Titik [merah]');
  await dialog.getByRole('button', { name: 'Upload gambar' }).click();
  await expect(dialog.getByText(/harus JPEG, PNG, atau WebP/)).toBeVisible();
  await dialog.getByLabel('File gambar').setInputFiles({ name: 'titik.png', mimeType: 'image/png', buffer: PNG });
  await dialog.getByRole('button', { name: 'Upload gambar' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('textbox', { name: 'Isi' })).toHaveValue(/!\[Titik merah\]\(\/api\/v1\/media\/[0-9a-f-]{36}#1x1\)/);
  await page.getByRole('button', { name: 'Preview' }).click();
  await expect(page.getByRole('heading', { name: 'Set', exact: true })).toBeVisible();
  await expect(page.getByAltText('Titik merah')).toBeVisible();

  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('status')).toHaveText('Tersimpan.');
  await expect(page).toHaveURL(/\/admin\/catatan\/[0-9a-f-]{36}/);
  const slug = title.toLowerCase().replaceAll(' ', '-');
  expect((await visitor.goto(`/catatan/${slug}`))!.status()).toBe(404);

  await page.getByRole('radio', { name: /Publik/ }).check();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('link', { name: 'Buka di Website' })).toHaveAttribute('href', `/catatan/${slug}`);
  expect((await visitor.goto(`/catatan/${slug}`))!.status()).toBe(200);
  await expect(visitor.getByRole('heading', { level: 1 })).toHaveText(title);
  // Catatan baru otomatis memakai jam sekarang.
  await expect(visitor.getByText('sekitar 1.210 kkal')).toBeVisible();
  await expect(visitor.locator('article time')).toHaveText(/ \d{4}, \d{2}\.\d{2}$/);
  await expect(visitor.getByAltText('Titik merah')).toHaveJSProperty('naturalWidth', 1);

  await page.getByRole('radio', { name: /Privat/ }).check();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('link', { name: 'Buka di Website' })).toBeHidden();
  expect((await visitor.goto(`/catatan/${slug}`))!.status()).toBe(404);
  expect(await (await visitor.request.get('/sitemap.xml')).text()).not.toContain(slug);

  await page.getByLabel('Cuplikan').fill('belum disimpan');
  // Di HP halaman edit punya tombol kembali, di layar lebar menunya di atas.
  if (page.viewportSize()!.width < 1024) await page.getByRole('banner').getByRole('link', { name: 'Catatan' }).click();
  else await page.getByRole('navigation', { name: 'Admin' }).getByRole('link', { name: 'Profil' }).click();
  const leave = page.getByRole('dialog', { name: 'Belum disimpan, nih' });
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
  await page.getByRole('textbox', { name: 'Judul' }).fill(title);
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
  await expect(page.getByRole('alert')).toContainText('Login-mu sudah habis');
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
  await expect(page.getByText('Nggak ada catatan yang cocok.')).toBeVisible();
});

test('editor visual menulis format, gambar, dan menu garis miring', async ({ page }) => {
  await page.goto('/admin/catatan/baru');
  const editor = page.getByRole('textbox', { name: 'Isi' });
  await editor.click();
  await page.keyboard.type('Pembuka **tebal** biasa');
  await page.keyboard.press('Enter');
  await page.keyboard.type('/subj');
  await expect(page.getByRole('listbox', { name: 'Sisipkan' }).getByRole('option')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await page.keyboard.type('Set utama');
  await expect(page.getByRole('button', { name: 'Subjudul', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Enter');
  await page.keyboard.type('latihan');
  await editor.getByText('latihan').dblclick();
  const toolbar = page.getByRole('toolbar', { name: 'Format tulisan' });
  await toolbar.getByRole('button', { name: 'Link' }).click();
  await page.getByLabel('Alamat link').fill('javascript:alert(1)');
  await page.getByRole('button', { name: 'Pasang' }).click();
  await expect(page.getByRole('alert')).toContainText('Alamatnya harus diawali');
  await page.getByLabel('Alamat link').fill('contoh.com/latihan');
  await page.getByRole('button', { name: 'Pasang' }).click();

  // Gambar yang ditempel membuka dialog dengan berkasnya sudah terisi.
  await editor.evaluate((node, base64) => {
    const data = new DataTransfer();
    data.items.add(new File([Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))], 'tempel.png', { type: 'image/png' }));
    node.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  }, PNG.toString('base64'));
  const dialog = page.getByRole('dialog', { name: 'Sisipkan gambar' });
  await expect(dialog.getByText('tempel.png')).toBeVisible();
  await dialog.getByLabel('Keterangan gambar').fill('Titik');
  await dialog.getByRole('button', { name: 'Upload gambar' }).click();
  await expect(dialog).toBeHidden();
  await expect(editor.getByAltText('Titik')).toBeVisible();
  await expect(editor).toContainText('latihan');

  await page.getByRole('button', { name: 'Markdown', exact: true }).click();
  await expect(editor).toHaveValue(/^Pembuka \*\*tebal\*\* biasa\n\n## Set utama\n\n[\s\S]*\[latihan\]\(https:\/\/contoh\.com\/latihan\)/);
  await expect(editor).toHaveValue(/!\[Titik\]\(\/api\/v1\/media\/[0-9a-f-]{36}#1x1\)/);
});

test('tempelan berbahaya tidak ikut masuk ke editor', async ({ page }) => {
  await page.goto('/admin/catatan/baru');
  const editor = page.getByRole('textbox', { name: 'Isi' });
  await editor.click();
  await editor.evaluate((node) => {
    const data = new DataTransfer();
    data.setData('text/html', `<p>aman</p><script>document.title='bocor'</script><iframe src="https://example.com"></iframe>
      <form action="https://example.com"><input name="sandi"><button>Masuk</button></form>
      <img src="https://example.com/lacak.png" onerror="document.title='bocor'"><a href="javascript:alert(1)">klik</a>`);
    data.setData('text/plain', 'aman');
    node.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await expect(editor).toContainText('aman');
  await expect(editor.locator('script, iframe, form, input, button, a, img[src*="example"]')).toHaveCount(0);
  await expect(page).not.toHaveTitle('bocor');
  // HTML yang diketik di mode Markdown tampil sebagai teks biasa.
  await page.getByRole('button', { name: 'Markdown', exact: true }).click();
  await editor.fill('<iframe src="https://example.com"></iframe>\n\n<form action="https://example.com"><input></form>');
  await page.getByRole('button', { name: 'Preview' }).click();
  const preview = page.locator('.prose');
  await expect(preview).toContainText('<iframe');
  await expect(preview.locator('iframe, form, input')).toHaveCount(0);
});

test('mengelola proyek dan pengalaman sampai tampil di website', async ({ page, browser }, info) => {
  const stamp = `${info.project.name} ${Date.now()}`;
  const visitor = await (await browser.newContext()).newPage();
  await page.goto('/admin/proyek');
  await page.getByRole('link', { name: 'Tambah proyek' }).click();
  await page.getByLabel('Nama proyek').fill(`Proyek ${stamp}`);
  await page.getByLabel('Link website').fill('javascript:alert(1)');
  await page.getByRole('radio', { name: /Publik/ }).check();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByLabel('Link website').fill('https://example.com');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page).toHaveURL(/\/admin\/proyek\/[0-9a-f-]{36}/);
  const url = await page.getByRole('link', { name: 'Buka di Website' }).getAttribute('href');
  expect((await visitor.goto(url!))!.status()).toBe(200);
  await expect(visitor.getByRole('link', { name: 'Buka website' })).toHaveAttribute('href', 'https://example.com');
  await page.getByRole('button', { name: 'Hapus', exact: true }).click();
  await page.getByRole('button', { name: 'Hapus proyek' }).click();
  await expect(page).toHaveURL('/admin/proyek');
  expect((await visitor.goto(url!))!.status()).toBe(404);

  await page.goto('/admin/pengalaman/baru');
  await page.getByLabel('Posisi').fill(`Posisi ${stamp}`);
  await page.getByLabel('Tempat').fill('Uji');
  await page.getByLabel('Mulai').fill('2019-01');
  await page.getByLabel('Selesai').fill('2018-01');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByLabel('Selesai')).toHaveAttribute('aria-invalid', 'true');
  await page.getByLabel('Selesai').fill('2020-01');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page).toHaveURL('/admin/pengalaman');
  await visitor.goto('/profil');
  await expect(visitor.getByRole('heading', { name: `Posisi ${stamp}` })).toBeVisible();
  await page.getByRole('link', { name: `Posisi ${stamp}` }).click();
  await page.getByRole('button', { name: 'Hapus', exact: true }).click();
  await page.getByRole('button', { name: 'Hapus pengalaman' }).click();
  await expect(page).toHaveURL('/admin/pengalaman');
});

test('profil tersimpan dan menolak tautan yang bukan https atau mailto', async ({ page }, info) => {
  // Hanya ada satu profil, jadi dua proyek tes yang berjalan bersamaan akan saling bentrok.
  test.skip(info.project.name !== 'desktop');
  await page.goto('/admin/profil');
  await page.getByRole('button', { name: 'Tambah link' }).click();
  const last = page.getByRole('listitem').filter({ has: page.getByRole('button', { name: 'Hapus link' }) }).last();
  await last.getByLabel(/Nama link/).fill('Jahat');
  await last.getByLabel(/Alamat link/).fill('javascript:alert(1)');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await last.getByRole('button', { name: 'Hapus link' }).click();
  await page.getByLabel('Sapaan').fill('Halo dari tes');
  await page.getByLabel('Makanan atau minuman favorit').fill('☕ Kopi Susu');
  await page.getByLabel('Tanggal lahir').fill('2000-08-05');
  await page.getByLabel('Yang tampil di paspor').selectOption('umur');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.locator('.save-bar').getByRole('status')).toHaveText('Tersimpan.');
  // Umurnya tampil, tetapi tanggal lahir lengkapnya tidak boleh ikut terkirim ke pengunjung.
  const html = await (await page.request.get('/profil')).text();
  expect(html).toMatch(/\d+ Tahun/);
  expect(html).toContain('Halo dari tes');
  expect(html).toContain('>Kopi Susu<');
  expect(html).toContain('title="Leo"');
  expect(html).not.toContain('2000-08-05');
  // Yang tidak dipilih tampil juga tidak dikirim.
  const passport = async (shows: string, badge: string) => {
    await page.getByLabel('Yang tampil di paspor').selectOption(shows);
    await page.getByLabel('Label foto paspor').fill(badge);
    const saved = page.waitForResponse((r) => r.url().endsWith('/admin/profile') && r.request().method() === 'PUT');
    await page.getByRole('button', { name: 'Simpan' }).click();
    expect((await saved).status()).toBe(200);
    await expect(page.locator('.save-bar').getByRole('status')).toHaveText('Tersimpan.');
    return (await page.request.get('/profil')).text();
  };
  const month = await passport('bulan', 'Kuli <b>Koding');
  expect(month).toContain('Kuli &lt;b&gt;Koding');
  expect(month).toContain('Agustus</dd>');
  expect(month).not.toMatch(/\d+ Tahun<|age:\d/);
  const sign = await passport('zodiak', '');
  expect(sign).toContain('Leo</dd>');
  expect(sign).not.toMatch(/Warga db-log<\/p>|Agustus<\/dd>|\d+ Tahun<|age:\d/);
  expect(await passport('umur', 'Warga db-log')).toMatch(/\d+ Tahun<\/dd>/);
  // Ulang tahunnya muncul di kalender Mading setiap tahun, tanpa ditambah sebagai acara.
  for (const year of [2027, 2028]) {
    await page.goto(`/mading?bulan=${year}-08`);
    await expect(page.getByRole('region', { name: /^Kalender/ }).getByRole('cell', { name: /^5 ?, Ulang Tahun Admin$/ })).toBeVisible();
  }
});

test('kategori baru langsung dipakai catatan dan tampil di website', async ({ page }, info) => {
  const name = `Uji ${info.project.name} ${Date.now() % 1_000_000}`;
  await page.goto('/admin/kategori');
  await page.getByRole('link', { name: 'Tambah kategori' }).click();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByText('Namanya belum diisi.')).toBeVisible();
  await page.getByLabel('Nama').fill(name);
  await page.getByRole('radio', { name: 'Kopi' }).check();
  // Pilihan ikon juga harus bisa diganti dengan tombol panah.
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Pesawat' })).toBeChecked();
  await page.getByRole('radio', { name: 'Merah muda' }).check();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page).toHaveURL('/admin/kategori');
  const categoryUrl = (await page.getByRole('link', { name }).getAttribute('href'))!;

  await page.goto('/admin/catatan/baru');
  await page.getByRole('textbox', { name: 'Judul' }).fill(`Catatan ${name}`);
  await page.getByLabel('Kategori', { exact: false }).selectOption({ label: name });
  await page.getByRole('radio', { name: /Publik/ }).check();
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page).toHaveURL(/\/admin\/catatan\/[0-9a-f-]{36}/);
  const entryUrl = page.url();
  await page.goto('/arsip');
  await page.getByRole('navigation', { name: 'Kategori' }).getByRole('link', { name }).click();
  await expect(page.getByRole('link', { name: `Catatan ${name}` })).toBeVisible();

  const remove = async (what: string) => {
    await page.getByRole('button', { name: 'Hapus', exact: true }).click();
    await page.getByRole('button', { name: `Hapus ${what}` }).click();
  };
  await page.goto(categoryUrl);
  await remove('kategori');
  await expect(page.getByRole('alert')).toContainText('Masih dipakai 1 catatan');
  await page.goto(entryUrl);
  await remove('catatan');
  await expect(page).toHaveURL('/admin');
  await page.goto(categoryUrl);
  await remove('kategori');
  await expect(page).toHaveURL('/admin/kategori');
});

test('foto kamera yang besar dikecilkan sebelum dikirim', async ({ page }) => {
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  // Foto berbintik 4000x3000, lebih besar dari batas 10 MB server.
  const base64 = await page.evaluate(async () => {
    const canvas = new OffscreenCanvas(4000, 3000);
    const context = canvas.getContext('2d')!;
    const image = context.createImageData(4000, 3000);
    for (let i = 0; i < image.data.length; i += 65_536) crypto.getRandomValues(image.data.subarray(i, i + 65_536));
    for (let i = 3; i < image.data.length; i += 4) image.data[i] = 255;
    context.putImageData(image, 0, 0);
    const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.95 });
    return new Promise<string>((done) => { const reader = new FileReader(); reader.onload = () => done(String(reader.result).split(',')[1]!); reader.readAsDataURL(blob); });
  });
  const buffer = Buffer.from(base64, 'base64');
  expect(buffer.length).toBeGreaterThan(10 * 1024 * 1024);
  await page.getByRole('button', { name: 'Pilih cover' }).click();
  const dialog = page.getByRole('dialog', { name: 'Gambar cover' });
  await dialog.getByLabel('File gambar').setInputFiles({ name: 'kamera.jpg', mimeType: 'image/jpeg', buffer });
  await expect(dialog.getByText(/Dikecilkan dari .* MB jadi/)).toBeVisible();
  await expect(dialog.getByAltText('Preview gambar yang dipilih')).toBeVisible();
  await dialog.getByLabel('Keterangan gambar').fill('Foto uji');
  await dialog.getByRole('button', { name: 'Upload gambar' }).click();
  await expect(dialog).toBeHidden();
  const cover = page.getByAltText('Foto uji');
  await expect(cover).toHaveAttribute('width', '1600');
  await expect(cover).toHaveAttribute('srcset', /\?w=480 480w, .*\?w=960 960w, .* 1600w/);
});

test('yang sudah login tidak diminta login lagi', async ({ page }) => {
  await page.goto('/admin/masuk');
  await expect(page).toHaveURL('/admin');
  await page.goto('/admin/masuk?ke=%2Fadmin%2Fkategori');
  await expect(page).toHaveURL('/admin/kategori');
  await page.goto(`/admin/masuk?ke=${encodeURIComponent('//jahat.example')}`);
  await expect(page).toHaveURL('/admin');
});

test('ganti password dari profil admin', async ({ page }) => {
  // Jawabannya ditiru supaya akun demo tidak berubah. Aturannya diuji di backend.
  const sent: unknown[] = [];
  await page.route('**/api/v1/auth/password', (route) => {
    sent.push(route.request().postDataJSON());
    return sent.length === 1 ? route.fulfill({ status: 422, json: { error: { message: 'x', details: { current_password: ['Password lama atau kodenya nggak cocok.'] } } } }) : route.fulfill({ status: 204 });
  });
  await page.goto('/admin/profil', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Ganti Password' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ganti Password' });
  const old = dialog.getByLabel('Password lama', { exact: true });
  await old.fill('lama-sekali-banget');
  await dialog.getByLabel('Password baru', { exact: true }).fill('baru-sekali-banget');
  await dialog.getByLabel('Kode authenticator').fill('123 456');
  await dialog.getByRole('button', { name: 'Lihat password baru' }).click();
  await expect(dialog.getByLabel('Password baru', { exact: true })).toHaveAttribute('type', 'text');
  await dialog.getByRole('button', { name: 'Simpan Password' }).click();
  await expect(dialog.getByText('nggak cocok')).toBeVisible();
  await expect(old).toBeFocused();
  await expect(dialog.getByLabel('Password baru', { exact: true })).toHaveAttribute('type', 'password');
  await dialog.getByRole('button', { name: 'Simpan Password' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('Password sudah diganti.')).toBeVisible();
  expect(sent[1]).toEqual({ current_password: 'lama-sekali-banget', new_password: 'baru-sekali-banget', code: '123456' });
});
