import { readFile } from 'node:fs/promises';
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
  await queued.getByLabel('Balasan').fill('Kepanjangan banget');
  await queued.getByRole('button', { name: 'Tampilkan' }).click();
  await expect(queued.getByText('Balasannya maksimal 15 karakter.')).toBeVisible();
  await queued.getByLabel('Balasan').fill('Makasih ya!');
  await queued.getByRole('button', { name: 'Tambah 🎉' }).click();
  await expect(queued.getByText('13 dari 15 karakter')).toBeVisible();
  await queued.getByRole('button', { name: 'Tampilkan' }).click();
  await expect(queued).toHaveCount(0);

  await other.reload();
  await expect(noteOf(other, text)).toContainText('Makasih ya! 🎉');
  const reply = noteOf(other, text).getByRole('button', { name: 'Respon dari admin: Makasih ya! 🎉' });
  const tip = reply.getByText('Respon dari admin', { exact: true });
  await expect(tip).toHaveCSS('opacity', '0');
  await reply.click();
  await expect(tip).toHaveCSS('opacity', '1');
  await expect(noteOf(other, text)).not.toContainText('Direview');
  await noteOf(other, text).getByRole('button', { name: /^Lihat detail catatan/ }).click();
  const detail = other.getByRole('dialog', { name: 'Detail Catatan' });
  await expect(detail).toContainText('Ditulis');
  await expect(detail).toContainText('Direview');
  await expect(detail).toContainText(text);
  await other.keyboard.press('Escape');
  await expect(detail).toBeHidden();
  await expect(noteOf(other, text).getByRole('button', { name: 'Edit' })).toHaveCount(0);
  await expect(other.locator('main iframe')).toHaveCount(0);
  expect(await other.content()).not.toContain(ip);

  await visitor.reload({ waitUntil: 'networkidle' });
  await noteOf(visitor, text).getByRole('button', { name: 'Edit' }).click();
  await visitor.getByRole('dialog', { name: 'Edit Catatan' }).getByLabel('Catatan', { exact: true }).fill(`${text} baru`);
  await visitor.getByRole('dialog').getByRole('button', { name: 'Simpan' }).click();
  await expect(noteOf(visitor, `${text} baru`)).toContainText('Menunggu review');
  await noteOf(visitor, `${text} baru`).getByRole('button', { name: /^Lihat detail catatan/ }).click();
  await expect(visitor.getByRole('dialog', { name: 'Detail Catatan' })).toContainText('Diedit');
  await visitor.keyboard.press('Escape');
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
  await expect(owner.getByRole('status').filter({ hasText: `Tersimpan: ${title}` })).toBeVisible();
  // Daftarnya pindah ke tahun acara itu, supaya yang baru disimpan langsung kelihatan.
  await expect(owner.getByRole('link', { name: title })).toBeVisible();

  const page = await visitorPage(browser);
  await page.goto('/mading?bulan=2027-08');
  const calendar = page.getByRole('region', { name: /^Kalender/ });
  await expect(calendar.getByRole('cell', { name: /^17 ?, Proklamasi Kemerdekaan$/ })).toBeVisible();
  for (const day of [18, 19]) await expect(calendar.getByRole('cell', { name: new RegExp(`^${day} ?, .*${title}`) })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Acara Terdekat' })).toBeVisible();
  await calendar.getByRole('link', { name: 'Bulan berikutnya' }).click();
  await expect(calendar.getByRole('heading')).toHaveText('Kalender September 2027');
  await expect(calendar).toContainText('Nggak ada libur atau acara di bulan ini.');

  await owner.getByRole('link', { name: title }).click();
  await owner.getByRole('button', { name: 'Hapus', exact: true }).click();
  await owner.getByRole('button', { name: 'Hapus Acara' }).click();
  await expect(owner).toHaveURL('/admin/mading/kalender?tahun=2027');
  await expect(owner.getByRole('link', { name: title })).toHaveCount(0);
});

test('catatan bisa ditempeli Pokémon', async ({ browser }) => {
  const page = await visitorPage(browser);
  const sprite = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  await page.route('**/api/v1/pokedex/25', (route) => route.fulfill({ json: { data: { number: 25, dex: 25, name: 'Pikachu', types: ['electric'], stats: [35, 55, 40, 50, 50, 90], genders: ['male', 'female'], sprite, sprite_female: null } } }));
  const sent: { pokemon: number | null }[] = [];
  await page.route('**/api/v1/board/notes', (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    sent.push(route.request().postDataJSON());
    return route.fulfill({ status: 422, json: { error: { code: 'VALIDATION_FAILED', message: 'Belum terkirim.', details: { pokemon: ['Pilih Pokémon dari daftarnya.'] }, request_id: 'x' } } });
  });
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  const form = page.getByRole('dialog', { name: 'Tempel Catatan' });
  await form.getByRole('textbox', { name: 'Catatan' }).fill('Pika pika');
  const pokemon = form.getByLabel('Pokémon', { exact: true });
  await pokemon.fill('Bukan Pokémon');
  await form.getByRole('button', { name: 'Kirim' }).click();
  await expect(form.getByText('Pilih Pokémon dari daftarnya.')).toBeVisible();
  await pokemon.fill('25');
  await expect(form.getByRole('img', { name: 'Pikachu' })).toBeVisible();
  await form.getByRole('button', { name: 'Kirim' }).click();
  await expect.poll(() => sent.map((note) => note.pokemon)).toEqual([0, 25]);
});

test('admin membalas pakai Pokémon, dan sprite-nya tampil di papan', async ({ browser }) => {
  const sprite = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const note = { id: '01900000-0000-7000-8000-000000000001', name: 'Budi', body: 'Halo dari tes balasan', styles: [], color: 'biru', reply: '', image: null, pokemon: null, reply_pokemon: null, by_admin: false, status: 'menunggu', created_at: '2026-12-28T00:00:00.000Z', updated_at: '2026-12-28T00:00:00.000Z', reviewed_at: null, reviewed_by: null, ip: null, deleted_at: null };
  const meta = { current_page: 1, per_page: 12, total: 1, last_page: 1 };
  const owner = await (await browser.newContext({ storageState: admin })).newPage();
  const sent: object[] = [];
  await owner.route('**/api/v1/pokedex/25', (route) => route.fulfill({ json: { data: { number: 25, dex: 25, name: 'Pikachu', types: ['electric'], stats: [35, 55, 40, 50, 50, 90], genders: ['male', 'female'], sprite, sprite_female: null } } }));
  await owner.route('**/api/v1/admin/board/notes?*', (route) => route.fulfill({ json: { data: [note], meta, counts: { menunggu: 1, tampil: 0, ditolak: 0, dihapus: 0 } } }));
  await owner.route('**/api/v1/admin/board/notes/*/review', (route) => { sent.push(route.request().postDataJSON()); return route.fulfill({ json: { data: note } }); });
  await owner.goto('/admin/mading?status=menunggu', { waitUntil: 'networkidle' });
  await owner.getByRole('button', { name: 'Balas pakai Pokémon' }).click();
  const dialog = owner.getByRole('dialog', { name: 'Balas pakai Pokémon' });
  await dialog.getByLabel('Pokémon', { exact: true }).fill('25');
  await dialog.getByRole('button', { name: 'Pakai' }).click();
  await expect(dialog).toBeHidden();
  await owner.getByRole('button', { name: 'Tampilkan' }).click();
  await expect.poll(() => sent).toEqual([{ status: 'tampil', reply: '', reply_pokemon: 25, updated_at: note.updated_at }]);

  const page = await visitorPage(browser);
  await page.route(/\/api\/v1\/board\/notes(\?.*)?$/, (route) => route.fulfill({ json: { data: [{ ...note, reply_pokemon: { number: 25, name: 'Pikachu' } }], meta } }));
  await page.goto('/profil', { waitUntil: 'networkidle' });
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Mading' }).click();
  await expect(page.getByRole('button', { name: 'Respon dari admin: Pikachu' })).toBeVisible();
  await expect(page.getByText('The Pokémon Company')).toBeVisible();
});

test('Mading muat di layar 320 piksel', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/mading');
  await expect(page.getByRole('heading', { level: 1, name: 'Mading' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('catatan baru ditempel dengan animasi, dan hilang dengan kepulan saat dihapus', async ({ browser }, info) => {
  const page = await visitorPage(browser);
  const text = `Gerak ${info.project.name} ${Date.now()}`;
  const sounds: string[] = [];
  page.on('response', (r) => { if (r.url().includes('/suara/')) sounds.push(new URL(r.url()).pathname); });
  await page.goto('/mading', { waitUntil: 'networkidle' });
  // Yang sudah ada di papan tidak ikut bergerak.
  await expect(page.locator('.animate-stick')).toHaveCount(0);
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  await page.getByRole('dialog').getByLabel('Catatan', { exact: true }).fill(text);
  await page.getByRole('dialog').getByRole('button', { name: 'Kirim' }).click();
  await expect(page.locator('.animate-stick')).toHaveText(new RegExp(text));
  await expect(page.locator('.animate-stick')).toHaveCount(1);
  await expect.poll(() => sounds).toContain('/suara/tempel.mp3');
  expect(sounds).not.toContain('/suara/hapus.mp3');
  await noteOf(page, text).getByRole('button', { name: 'Hapus' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Hapus Catatan' }).click();
  await expect(page.locator('.animate-poof')).toHaveCount(1);
  await expect(noteOf(page, text)).toHaveCount(0);
  expect(sounds).toContain('/suara/hapus.mp3');
  await expect(page.locator('.animate-poof')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Tempel Catatan' })).toBeFocused();
});

test('halaman di belakang dialog tidak ikut tergulir', async ({ browser }, info) => {
  const page = await visitorPage(browser);
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  const dialog = page.getByRole('dialog', { name: 'Tempel Catatan' });
  await expect(dialog.getByRole('textbox', { name: 'Catatan', exact: true })).toBeFocused();
  const y = () => page.evaluate(() => scrollY);
  const before = await y();
  const height = page.viewportSize()!.height;
  const cdp = await page.context().newCDPSession(page);
  // Area gelap di luar dialog, lalu bilah judulnya.
  const { x, y: top } = (await dialog.getByRole('heading', { name: 'Tempel Catatan' }).boundingBox())!;
  for (const [atX, atY] of [[5, height / 2], [x + 20, top + 10]] as const) await cdp.send('Input.synthesizeScrollGesture', { x: atX, y: atY, yDistance: -300, speed: 1500, gestureSourceType: info.project.name === 'hp' ? 'touch' : 'mouse' });
  expect(await y()).toBe(before);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.mouse.move(5, height / 2);
  await page.mouse.wheel(0, 300);
  await expect.poll(y).toBeGreaterThan(before);
});

test('GIF di Mading bergerak, dan berhenti saat animasinya dijeda', async ({ browser }, info) => {
  const page = await visitorPage(browser);
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const text = `Gif ${info.project.name} ${Date.now()}`;
  // Dua frame 2x2 piksel, merah lalu biru.
  const gif = Buffer.from('47494638396102000200f00000ff00000000ff21ff0b4e45545343415045322e30030100000021f9040414000000' + '2c0000000002000200000202845100' + '21f9040414000000' + '2c00000000020002000002028c5300' + '3b', 'hex');
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Catatan', { exact: true }).fill(text);
  const input = form.getByLabel('Gambar', { exact: true });
  await input.setInputFiles({ name: 'besar.gif', mimeType: 'image/gif', buffer: Buffer.concat([gif, Buffer.alloc(5 * 1024 * 1024)]) });
  await expect(form.getByText(/maksimal 5 MB\. Coba/)).toBeVisible();
  await expect(form.getByRole('button', { name: 'Kirim' })).toBeDisabled();
  await input.setInputFiles({ name: 'a.gif', mimeType: 'image/gif', buffer: gif });
  await form.getByRole('button', { name: 'Kirim' }).click();
  const image = noteOf(page, text).getByRole('img', { name: 'Gambar dari Anonim' });
  const loaded = () => image.evaluate((el: HTMLImageElement) => el.naturalWidth);
  await expect(image).toHaveCount(1);
  await expect(image).toHaveClass(/gif-moving/);
  await expect.poll(loaded).toBeGreaterThan(0);
  const src = (await image.getAttribute('src'))!;
  expect((await (await page.request.get(src)).body()).includes('ANIM')).toBe(true);
  expect((await (await page.request.get(`${src}?diam=1`)).body()).includes('ANIM')).toBe(false);
  await page.getByRole('button', { name: 'Jeda animasi' }).click();
  await expect(image).toHaveClass(/gif-still/);
  await expect.poll(loaded).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Jalankan animasi' }).click();
  await expect(image).toHaveClass(/gif-moving/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(image).toHaveClass(/gif-still/);
  await noteOf(page, text).getByRole('button', { name: 'Hapus' }).click();
  await form.getByRole('button', { name: 'Hapus Catatan' }).click();
  await expect(noteOf(page, text)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('gambar ikut ditempel, dikecilkan, dan orang lain baru melihatnya setelah direview', async ({ browser }, info) => {
  const page = await visitorPage(browser);
  const errors: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const text = `Foto ${info.project.name} ${Date.now()}`;
  await page.goto('/mading', { waitUntil: 'networkidle' });
  // Foto berbintik sebesar kamera, dibuat di browser supaya tidak perlu berkas contoh.
  const big = Buffer.from(await page.evaluate(async () => {
    const canvas = new OffscreenCanvas(3000, 2000);
    const draw = canvas.getContext('2d')!;
    for (let i = 0; i < 40_000; i++) { draw.fillStyle = `hsl(${i % 360} 60% 60%)`; draw.fillRect((i * 97) % 3000, (i * 53) % 2000, 24, 24); }
    const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: 'image/jpeg', quality: 1 })).arrayBuffer());
    let out = '';
    for (let i = 0; i < bytes.length; i += 8192) out += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(out);
  }), 'base64');
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  const form = page.getByRole('dialog');
  await form.getByLabel('Catatan', { exact: true }).fill(text);
  await form.getByLabel('Gambar', { exact: true }).setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: big });
  await expect(form.getByText(/Dikecilkan dari/)).toBeVisible();
  await form.getByRole('button', { name: 'Lepas' }).click();
  await expect(form.getByRole('img')).toHaveCount(0);
  await form.getByLabel('Gambar', { exact: true }).setInputFiles({ name: 'a.jpg', mimeType: 'image/jpeg', buffer: big });
  await expect(form.getByRole('img')).toBeVisible();
  await form.getByRole('button', { name: 'Kirim' }).click();
  const image = noteOf(page, text).getByRole('img', { name: 'Gambar dari Anonim' });
  await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  const src = (await image.getAttribute('src'))!;
  const saved = await page.request.get(src);
  expect(saved.headers()['content-type']).toBe('image/webp');
  expect((await saved.body()).length).toBeLessThan(big.length / 4);
  expect((await (await visitorPage(browser)).request.get(src)).status()).toBe(404);

  await noteOf(page, text).getByRole('button', { name: 'Edit' }).click();
  await form.getByRole('button', { name: 'Lepas' }).click();
  await form.getByRole('button', { name: 'Simpan' }).click();
  await expect(noteOf(page, text)).toBeVisible();
  await expect(image).toHaveCount(0);
  await noteOf(page, text).getByRole('button', { name: 'Hapus' }).click();
  await form.getByRole('button', { name: 'Hapus Catatan' }).click();
  await expect(noteOf(page, text)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('panduan muncul sekali, bisa diulang, dan berakhir di dialog menulis', async ({ browser }) => {
  const page = await visitorPage(browser);
  await page.context().clearCookies({ name: 'panduan-mading' });
  await page.goto('/mading', { waitUntil: 'networkidle' });
  const guide = page.getByRole('dialog', { name: 'Cara Pakai Mading' });
  await expect(guide).toContainText('Langkah 1 dari 3');
  await expect(guide.getByRole('button', { name: 'Langkah berikutnya' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(guide).toBeHidden();
  await page.reload({ waitUntil: 'networkidle' });
  await expect(guide).toBeHidden();

  await page.getByRole('button', { name: 'Cara pakai Mading' }).click();
  await guide.getByRole('button', { name: 'Langkah berikutnya' }).click();
  await expect(guide).toContainText('Aku Cek Dulu');
  await guide.getByRole('button', { name: 'Langkah sebelumnya' }).click();
  await expect(guide).toContainText('Langkah 1 dari 3');
  await guide.getByRole('button', { name: 'Lewati' }).click();
  await expect(guide).toBeHidden();
  await page.getByRole('button', { name: 'Cara pakai Mading' }).click();
  await guide.getByRole('button', { name: 'Langkah berikutnya' }).click();
  await guide.getByRole('button', { name: 'Langkah berikutnya' }).click();
  expect(await guide.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
  await guide.getByRole('button', { name: 'Tulis Catatan' }).click();
  await expect(guide).toBeHidden();
  await expect(page.getByRole('dialog', { name: 'Tempel Catatan' }).getByLabel('Catatan', { exact: true })).toBeVisible();
});

test('panduan menunggu layar pembuka selesai', async ({ browser }) => {
  const page = await visitorPage(browser);
  await page.context().clearCookies();
  await page.goto('/mading', { waitUntil: 'networkidle' });
  const guide = page.getByRole('dialog', { name: 'Cara Pakai Mading' });
  await expect(guide).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('.splash')).toHaveCount(0);
});

test('kritik dan saran terkirim anonim, lalu ditandai dan dihapus admin', async ({ browser }, info) => {
  const ip = randomIp();
  const visitor = await visitorPage(browser, ip);
  const text = `Saran ${info.project.name} ${Date.now()} <b>tebal</b>`;
  await visitor.goto('/mading', { waitUntil: 'networkidle' });
  await expect(visitor.getByText('Share your thoughts!')).toBeVisible();
  const opener = visitor.getByRole('button', { name: 'Kritik dan Saran' });
  await opener.press('Enter');
  const dialog = visitor.getByRole('dialog', { name: 'Kritik dan Saran' });
  await dialog.getByRole('button', { name: 'Kirim Pesan' }).click();
  await expect(dialog.getByText('Pesannya belum diisi.')).toBeVisible();
  await expect(dialog.getByLabel('Pesan')).toBeFocused();
  await dialog.getByLabel('Pesan').fill(text);
  // Tertutup tanpa sengaja tidak menghilangkan tulisannya, dan fokusnya kembali ke tombol.
  await visitor.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.press('Enter');
  await expect(dialog.getByLabel('Pesan')).toHaveValue(text);
  await dialog.getByRole('button', { name: 'Kirim Pesan' }).click();
  const thanks = visitor.getByRole('dialog', { name: 'Makasih, ya!' });
  await expect(thanks.getByRole('button', { name: 'Tutup', exact: true })).toBeFocused();
  await thanks.getByRole('button', { name: 'Tutup', exact: true }).click();
  await opener.click();
  await dialog.getByLabel('Pesan').fill('Kedua');
  await dialog.getByRole('button', { name: 'Kirim Pesan' }).click();
  await expect(dialog.getByText(/sudah ada satu pesan hari ini/)).toBeVisible();

  const owner = await (await browser.newContext({ storageState: admin })).newPage();
  await owner.goto('/admin/mading/saran', { waitUntil: 'networkidle' });
  const message = owner.getByRole('main').getByRole('listitem').filter({ hasText: text });
  await message.getByRole('button', { name: 'Tandai Sudah Dibaca' }).click();
  await expect(message).toHaveCount(0);
  await owner.getByRole('link', { name: /^Sudah Dibaca/ }).click();
  await message.getByRole('button', { name: 'Hapus' }).click();
  await owner.getByRole('dialog').getByRole('button', { name: 'Hapus Pesan' }).click();
  await expect(message).toHaveCount(0);
  await expect(owner.getByRole('status')).toHaveText('Pesannya sudah dihapus.');
});

test('widget pengunjung tampil, dan Mading tetap terbuka tanpa angkanya', async ({ page }) => {
  const { data } = await (await page.request.get('/api/v1/visitors')).json();
  await page.goto('/mading', { waitUntil: 'networkidle' });
  const widget = page.getByRole('region', { name: 'Pengunjung' });
  if (!data) return expect(widget).toHaveCount(0);
  await expect(widget.getByRole('list', { name: 'Pengunjung per hari' }).getByRole('listitem')).toHaveCount(data.days.length);
  await expect(page.getByRole('region', { name: 'Kata Warga' })).toContainText('Pengunjung');
  await expect(widget).toContainText(data.today.toLocaleString('id-ID'));
  await page.route('**/api/v1/visitors', (route) => route.abort());
  await page.goto('/profil', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Mading' }).filter({ visible: true }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mading' })).toBeVisible();
  await expect(widget).toHaveCount(0);
});

test('widget fakta memuat tiga fakta beserta sumbernya', async ({ page }) => {
  await page.goto('/mading');
  const facts = page.getByRole('region', { name: 'Fakta Hari Ini' }).getByRole('listitem');
  await expect(facts).toHaveCount(3);
  for (const fact of await facts.all()) await expect(fact.getByRole('link', { name: /^Sumber: Wikipedia/ })).toHaveAttribute('href', /^https:\/\/en\.wikipedia\.org\/wiki\/\S+$/);
});

test('paspor dilempar masuk saat terlihat, dan langsung tampil kalau gerak dikurangi', async ({ page }) => {
  // Layar pendek di HP: paspornya di bawah layar, jadi animasinya menunggu sampai digulir ke sana.
  const phone = page.viewportSize()!.width < 1024;
  if (phone) await page.setViewportSize({ width: 390, height: 400 });
  await page.goto('/profil', { waitUntil: 'networkidle' });
  const card = page.locator('.animate-toss');
  if (phone) await expect(card).toHaveCSS('opacity', '0');
  await card.locator('..').evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await expect(card).toHaveCSS('opacity', '1');
  await expect.poll(() => card.evaluate((element) => element.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation && ['toss', 'sticker', 'stamp'].includes(a.animationName)).length)).toBe(0);
  await expect(card.getByRole('img', { name: /^Stempel kedatangan, \d+ [A-Z]{3} \d{4}$/ })).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/profil', { waitUntil: 'commit' });
  await card.waitFor({ state: 'attached' });
  expect(await card.evaluate((element) => getComputedStyle(element).opacity)).toBe('1');
});

test('paspor pengunjung diedit di kartunya dan disimpan sebagai PNG 9:16 tanpa mengirim apa pun', async ({ page }) => {
  // Di layar sentuh ada menu Bagikan. Di sini dimatikan, supaya gambarnya selalu diunduh.
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: () => false }); });
  await page.goto('/profil', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Kustom Paspormu' }).click();
  const dialog = page.getByRole('dialog', { name: 'Kustom Paspormu' });
  const sent: string[] = [];
  // Mengambil suara dan ikon tab dari website sendiri tidak membawa isi paspor.
  const ownFile = (request: { method(): string; url(): string }) => request.method() === 'GET' && /^http:\/\/[^/]+\/(suara\/\w+\.mp3|favicon\.svg\?v=\d+)$/.test(request.url());
  page.on('request', (request) => { if (!ownFile(request) && /^https?:/.test(request.url()) && !/\.(js|css|woff2)(\?|$)/.test(request.url()) && !request.url().includes('/pantau/')) sent.push(request.url()); });
  await expect(dialog.getByLabel('Tulisan di bawah kartu')).toHaveAttribute('placeholder', 'Catatan (opsional)');
  await expect(dialog.getByLabel('Judul kartu')).toHaveValue('Paspor');
  await expect(dialog.getByLabel('Label di foto')).toHaveValue('Warga db-log');
  await dialog.getByRole('button', { name: 'Simpan Gambar' }).click();
  await expect(dialog.getByRole('alert')).toHaveText('Isi namamu dulu, ya.');
  await expect(dialog.getByLabel('Nama')).toBeFocused();

  const html = '<img src=x onerror=alert(1)>';
  await dialog.getByLabel('Nama').fill(html);
  await expect(dialog.getByLabel('Nama')).toHaveValue(html.slice(0, 20));
  for (const [label, value] of [['Judul kartu', 'Paspor Tes'], ['Label di foto', 'Warga Tes'], ['Salam', 'Halo!'], ['Favorit', 'Es kopi'], ['Pekerjaan', 'Tukang kebun'], ['Tulisan di bawah kartu', 'Sampai jumpa']] as const) await dialog.getByLabel(label).fill(value);
  const shown = dialog.getByLabel('Yang tampil di kartu');
  await expect(shown).toHaveCount(0);
  await dialog.getByLabel('Tanggal lahir').fill('2000-08-05');
  await expect(shown.getByRole('option')).toHaveText(['Leo', 'Agustus', /^\d+ Tahun$/]);
  await shown.selectOption('bulan');
  await dialog.getByRole('textbox', { name: 'Keahlian' }).fill('React, <b>tebal</b>, , react');
  await expect(dialog.getByRole('list', { name: 'Keahlian di kartu' }).getByRole('listitem')).toHaveText(['React', '<b>tebal</b>']);
  await dialog.getByRole('radio', { name: 'Pink' }).check();
  const photo = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 80; c.height = 100; const x = c.getContext('2d')!; x.fillStyle = '#ff0000'; x.fillRect(0, 0, 80, 100); return c.toDataURL('image/png').split(',')[1]!; }), 'base64');
  await dialog.locator('input[type=file]').setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: photo });
  await expect(dialog.getByRole('img', { name: 'Fotomu di paspor' })).toBeVisible();
  expect(await dialog.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);

  const [download] = await Promise.all([page.waitForEvent('download'), dialog.getByRole('button', { name: 'Simpan Gambar' }).click()]);
  expect(download.suggestedFilename()).toBe('paspor-img-src-x-onerror-a.png');
  const png = await readFile(await download.path());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1080, 1920]);
  await expect(dialog.getByRole('status')).toContainText('Paspormu sudah jadi.');
  expect(sent).toEqual([]);

  // Tertutup tidak sengaja pun isinya masih ada.
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Kustom Paspormu' }).click();
  await expect(dialog.getByLabel('Judul kartu')).toHaveValue('Paspor Tes');
});

test('isi papan ditempel berurutan, dan langsung tampil kalau gerak dikurangi', async ({ page }) => {
  const delays = () => page.locator('.animate-arrive').evaluateAll((notes) => notes.map((note) => note.getAnimations().map((a) => Number(a.effect!.getTiming().delay))[0]));
  await page.goto('/mading', { waitUntil: 'commit' });
  await page.locator('.animate-arrive').first().waitFor();
  const styles = await page.locator('.animate-arrive').evaluateAll((notes) => notes.map((note) => getComputedStyle(note).animationDelay));
  expect(styles.slice(0, 3)).toEqual(['0s', '0.06s', '0.12s']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload({ waitUntil: 'networkidle' });
  expect((await delays()).every((delay) => delay === undefined)).toBe(true);
  await expect(page.locator('.animate-arrive').first()).toHaveCSS('opacity', '1');
});

test('catatan bisa diformat, diberi emoji, dan formatnya tetap ada saat diedit', async ({ browser }, info) => {
  const page = await visitorPage(browser);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const text = `Format ${info.project.name} ${Date.now()}`;
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  const form = page.getByRole('dialog');
  const editor = form.getByRole('textbox', { name: 'Catatan', exact: true });
  await expect(editor).toBeFocused();
  await form.getByRole('button', { name: 'Tebal' }).click();
  await page.keyboard.type(text);
  await form.getByRole('button', { name: 'Tebal' }).click();
  await form.getByRole('button', { name: 'Emoji' }).click();
  await form.getByRole('button', { name: 'Tunas' }).click();
  await expect(form.getByText(`${text.length + 1} dari 255 karakter`)).toBeVisible();
  await form.getByRole('button', { name: 'Kopi' }).focus();
  await page.keyboard.press('Escape');
  await expect(form.getByRole('group', { name: 'Pilih emoji' })).toHaveCount(0);
  await expect(editor).toBeFocused();
  await page.keyboard.press('Enter');
  await form.getByRole('button', { name: 'Daftar poin' }).click();
  await page.keyboard.type('satu');
  await page.keyboard.press('Enter');
  await page.keyboard.type('dua');

  // Tempelan dari website lain: tulisannya masuk, sisanya dibuang.
  await editor.evaluate((el) => {
    const data = new DataTransfer();
    data.setData('text/html', '<em>miring</em><script>window.jahat = 1</script><iframe src="/"></iframe><img src="x" onerror="window.jahat = 1"><a href="javascript:window.jahat=1">tautan</a>');
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
  });
  await expect(editor.locator('em')).toHaveText('miring');
  await expect(editor.locator('a, iframe, script, img[onerror]')).toHaveCount(0);

  // Yang kepanjangan tidak dipotong diam-diam, tapi belum bisa dikirim.
  // Ketikan yang berdekatan dibatalkan sekaligus oleh Undo, jadi ditunggu dulu supaya terpisah.
  await page.waitForTimeout(700);
  await page.keyboard.insertText('x'.repeat(255));
  await expect(form.getByText(/^Kepanjangan \d+ karakter\.$/)).toBeVisible();
  await expect(form.getByRole('button', { name: 'Kirim' })).toBeDisabled();
  await page.keyboard.press('ControlOrMeta+z');
  await form.getByRole('button', { name: 'Kirim' }).click();

  const note = noteOf(page, text);
  await expect(note.locator('strong')).toHaveText(text);
  await expect(note.getByRole('article')).toContainText('🌱');
  await expect(note.locator('article ul li')).toHaveText(['satu', /^duamiring/]);
  await expect(note.locator('em')).toHaveText('miring');
  await note.getByRole('button', { name: 'Edit' }).click();
  await expect(editor.locator('strong')).toHaveText(text);
  await expect(editor.locator('li')).toHaveCount(2);
  expect(await form.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
  await form.getByRole('button', { name: 'Batal' }).click();
  await note.getByRole('button', { name: 'Hapus' }).click();
  await form.getByRole('button', { name: 'Hapus Catatan' }).click();
  await expect(note).toHaveCount(0);
  expect(await page.evaluate(() => 'jahat' in window)).toBe(false);
  expect(errors).toEqual([]);
});

test('kalau editornya gagal dimuat, catatan tetap bisa ditulis', async ({ browser }) => {
  const page = await visitorPage(browser);
  await page.route(/note-editor/, (route) => route.abort());
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  const plain = page.getByRole('dialog').getByRole('textbox', { name: 'Catatan', exact: true });
  await plain.fill('tetap bisa');
  await expect(plain).toHaveValue('tetap bisa');
  await expect(page.getByText('10 dari 255 karakter')).toBeVisible();
});

test('judul dan tombol X di dialog tetap terlihat saat isinya digulir', async ({ browser }) => {
  const page = await visitorPage(browser);
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Tempel Catatan' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('textbox', { name: 'Catatan', exact: true })).toBeFocused();
  await dialog.getByRole('button', { name: 'Kirim' }).scrollIntoViewIfNeeded();
  await expect(dialog.getByRole('heading', { name: 'Tempel Catatan' })).toBeInViewport({ ratio: 1 });
  expect(await dialog.evaluate((el) => [el.scrollTop, el.scrollWidth - el.clientWidth])).toEqual([0, 0]);
  await dialog.getByRole('button', { name: 'Tutup dialog' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Tempel Catatan' })).toBeFocused();
});

test('isi dialog tidak bisa bergeser ke samping di layar 320 piksel', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const [path, name] of [['/mading', 'Tempel Catatan'], ['/mading', 'Kritik dan Saran'], ['/mading', 'Cara pakai Mading'], ['/profil', 'Kustom Paspormu']] as const) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name }).click();
    await expect(page.getByRole('dialog').getByRole('status', { name: 'Menyiapkan editor' })).toHaveCount(0);
    expect(await page.getByRole('dialog').evaluate((el) => Math.max(...[el, ...el.children].map((part) => part.scrollWidth - part.clientWidth))), name).toBe(0);
  }
});

test('catatan di papan tersusun rapat dan urutannya tetap dari yang terbaru', async ({ page }) => {
  await page.goto('/mading', { waitUntil: 'networkidle' });
  const items = page.getByRole('region', { name: 'Catatan di papan' }).locator('ul[data-packed] > li');
  await expect(items.first()).toBeVisible();
  const boxes = await items.evaluateAll((list) => list.map((item) => { const { left, top, bottom } = item.getBoundingClientRect(); return { left: Math.round(left), top, bottom, at: item.querySelector('time')!.dateTime }; }));
  expect(boxes.length).toBeGreaterThan(2);
  expect(boxes.map(({ at }) => at)).toEqual(boxes.map(({ at }) => at).toSorted((a, b) => Date.parse(b) - Date.parse(a)));
  const columns = new Map<number, typeof boxes>();
  for (const box of boxes) columns.set(box.left, [...(columns.get(box.left) ?? []), box]);
  for (const column of columns.values()) column.slice(1).forEach((box, i) => {
    const gap = box.top - column[i]!.bottom;
    expect(gap).toBeGreaterThanOrEqual(43);
    expect(gap).toBeLessThanOrEqual(49);
  });
  // Tiap catatan masuk ke kolom yang paling pendek saat itu, jadi tidak ada yang mulai di atas pendahulunya.
  boxes.slice(1).forEach((box, i) => expect(box.top).toBeGreaterThanOrEqual(boxes[i]!.top - 1));
});

test('widget Mading mengisi dua kolom tanpa celah, dan di HP tetap satu kolom', async ({ page, isMobile }) => {
  await page.goto('/mading', { waitUntil: 'networkidle' });
  const boxes = await page.locator('#papan').evaluate((board) => [...board.parentElement!.children].map((item) => {
    const el = item as HTMLElement;
    return { left: el.offsetLeft, top: el.offsetTop, bottom: el.offsetTop + el.offsetHeight };
  }));
  expect(boxes.length).toBeGreaterThanOrEqual(3);
  if (isMobile) {
    for (const [index, box] of boxes.slice(1).entries()) {
      expect(box.left).toBe(boxes[0]!.left);
      expect(box.top).toBeGreaterThanOrEqual(boxes[index]!.bottom);
    }
    return;
  }
  const ends = [boxes[0]!.bottom, boxes[1]!.bottom];
  expect(boxes[1]!.top).toBe(boxes[0]!.top);
  for (const box of boxes.slice(2)) {
    const column = box.left === boxes[0]!.left ? 0 : 1;
    // Jaraknya dibulatkan ke baris 4px.
    expect(box.top - ends[column]!).toBeGreaterThanOrEqual(36);
    expect(box.top - ends[column]!).toBeLessThanOrEqual(48);
    ends[column] = box.bottom;
  }
  // Kolom yang satu tidak pernah lebih panjang dari yang lain melebihi satu widget.
  const tallest = Math.max(...boxes.map(({ top, bottom }) => bottom - top));
  expect(Math.abs(ends[0]! - ends[1]!)).toBeLessThanOrEqual(tallest);
});
