import { expect, test } from '@playwright/test';

test('membuka catatan dari beranda, tag, dan arsip', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.getByRole('region', { name: 'Jurnal harian' }).getByRole('link', { name: 'Contoh: latihan garis lengkung' }).first().click();
  await expect(page).toHaveURL('/catatan/contoh-latihan-garis-lengkung');
  await expect(page).toHaveTitle(/^Contoh: latihan garis lengkung/);
  await page.getByRole('link', { name: 'tinta' }).click();
  await expect(page).toHaveURL('/arsip?tag=tinta');
  await expect(page.getByRole('status')).toHaveText('1 catatan');
  await page.getByRole('link', { name: 'Hapus saringan' }).click();
  await expect(page).toHaveURL('/arsip');
  await page.getByRole('link', { name: 'Gym', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Gym', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Kode', exact: true })).not.toHaveAttribute('aria-current');
  await page.getByLabel('Cari catatan').fill('deadlift');
  await page.getByRole('button', { name: 'Cari' }).click();
  await expect(page.getByRole('link', { name: 'Contoh: deadlift ringan' })).toBeVisible();
  await page.getByText('Saring menurut bulan atau tag').click();
  await page.getByRole('link', { name: 'Desember 2026' }).click();
  await expect(page).toHaveURL('/arsip?bulan=2026-12');
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Tentang' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tentang' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('mengingat pilihan tema setelah dimuat ulang', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const paper = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const light = await paper();
  await page.getByRole('button', { name: 'Ganti tema terang atau gelap' }).click();
  const dark = await paper();
  expect(dark).not.toBe(light);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'gelap');
  expect(await paper()).toBe(dark);
});

test('bisa dipakai dengan keyboard', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Langsung ke isi' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.locator('#isi')).toBeFocused();
});

test('menjawab 404 untuk catatan dan halaman yang tidak ada', async ({ page }) => {
  expect((await page.goto('/catatan/tidak-ada'))!.status()).toBe(404);
  await expect(page.getByRole('link', { name: 'Buka arsip' })).toBeVisible();
  expect((await page.goto('/ngawur'))!.status()).toBe(404);
});

test('tidak menaruh isi admin di HTML dari server', async ({ request }) => {
  const html = await (await request.get('/admin')).text();
  expect(html).toContain('noindex, nofollow');
  expect(html).not.toContain('Tulis catatan');
});

test('kalender di beranda membuka catatan hari itu', async ({ page }) => {
  await page.goto('/');
  const calendar = page.getByRole('table');
  await expect(calendar.getByRole('columnheader')).toHaveCount(7);
  const day = calendar.getByRole('link').first();
  const number = (await day.getAttribute('aria-label'))?.match(/No\. \d+/)?.[0];
  expect(number).toBeTruthy();
  await day.click();
  await expect(page).toHaveURL(/\/catatan\//);
  await expect(page.locator('article header')).toContainText(number!);
});

test('beranda menampilkan portofolio dan membuka proyek', async ({ page }) => {
  await page.goto('/');
  for (const name of ['Proyek pilihan', 'Pengalaman kerja', 'Galeri gambar', 'Jurnal harian']) await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  const project = page.getByRole('region', { name: 'Proyek pilihan' }).getByRole('link').first();
  const title = await project.textContent();
  await project.click();
  await expect(page).toHaveURL(/\/proyek\//);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title!);
});

// Header lengkap hanya ada di hasil build. Mode dev memakai skrip sisipan tanpa nonce.
test('header keamanan menolak skrip sisipan dan iframe', async ({ page, request }) => {
  test.skip(!process.env.PRODUCTION_BUILD, 'butuh hasil build');
  const violations: string[] = [];
  page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) violations.push(m.text()); });
  for (const path of ['/', '/proyek', '/arsip', '/catatan/contoh-latihan-garis-lengkung', '/tentang', '/admin/masuk']) {
    const policy = (await request.get(path)).headers()['content-security-policy']!;
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toMatch(/script-src [^;]*'nonce-/);
    expect(policy.match(/script-src [^;]*/)![0]).not.toContain('unsafe-inline');
    await page.goto(path, { waitUntil: 'networkidle' });
  }
  expect(violations).toEqual([]);
  await page.evaluate(() => {
    const script = document.createElement('div');
    script.innerHTML = '<img src="/tidak-ada" onerror="window.bocor=1"><iframe src="https://example.com"></iframe>';
    const inline = document.createElement('script');
    inline.textContent = 'window.bocor=2';
    document.body.append(script, inline);
  });
  await expect.poll(() => violations.length).toBeGreaterThan(1);
  expect(await page.evaluate(() => 'bocor' in window)).toBe(false);
});

test('tombol kembali ke atas memindahkan layar dan fokus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'networkidle' });
  const button = page.getByRole('button', { name: 'Kembali ke atas' });
  await expect(button).toHaveCount(0);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(button).toBeVisible();
  // Tombol tidak boleh menutupi tautan footer atau navigasi bawah.
  const box = (await button.boundingBox())!;
  expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  for (const link of await page.locator('footer a, nav a').all()) {
    const other = await link.boundingBox();
    if (other) expect(other.x + other.width <= box.x || other.x >= box.x + box.width || other.y + other.height <= box.y || other.y >= box.y + box.height).toBe(true);
  }
  await button.focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('#atas')).toBeFocused();
  await expect(button).toHaveCount(0);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('banner').getByRole('link').first()).toBeFocused();
});
