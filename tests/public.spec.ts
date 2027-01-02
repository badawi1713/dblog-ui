import { expect, test } from '@playwright/test';

test('membuka catatan dari beranda, tag, dan arsip', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.getByRole('region', { name: 'Catatan terbaru' }).getByRole('link', { name: 'Contoh: latihan garis lengkung' }).first().click();
  await expect(page).toHaveURL('/catatan/contoh-latihan-garis-lengkung');
  await expect(page).toHaveTitle(/^Contoh: latihan garis lengkung/);
  await page.getByRole('link', { name: 'tinta' }).click();
  await expect(page).toHaveURL('/arsip?tag=tinta');
  await expect(page.getByRole('status')).toHaveText('1 catatan');
  await page.getByRole('link', { name: 'Hapus filter' }).click();
  await expect(page).toHaveURL('/arsip');
  await page.getByRole('link', { name: 'Gym', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Gym', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('link', { name: 'Kode', exact: true })).not.toHaveAttribute('aria-current');
  await page.getByLabel('Cari catatan').fill('deadlift');
  await page.getByRole('button', { name: 'Cari' }).click();
  await expect(page.getByRole('link', { name: 'Contoh: deadlift ringan' })).toBeVisible();
  await page.getByText('Filter bulan atau tag').click();
  await page.getByRole('link', { name: 'Desember 2026' }).click();
  await expect(page).toHaveURL('/arsip?bulan=2026-12');
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Profil' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Profil' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('mengingat pilihan tema setelah dimuat ulang', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const paper = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const light = await paper();
  await page.getByRole('button', { name: 'Ganti tema terang atau gelap' }).click();
  await expect.poll(paper).not.toBe(light);
  const dark = await paper();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'gelap');
  expect(await paper()).toBe(dark);
});

test('animasi latar bisa dijeda, diingat, dan mati saat gerak dikurangi', async ({ page }) => {
  const states = () => page.evaluate(() => [...new Set([...document.querySelectorAll('.ambient')].map((el) => { const { animationName, animationPlayState } = getComputedStyle(el); return animationName === 'none' ? 'mati' : animationPlayState; }))]);
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(await states()).toEqual(['running']);
  await page.getByRole('button', { name: 'Jeda animasi' }).click();
  expect(await states()).toEqual(['paused']);
  await page.reload({ waitUntil: 'networkidle' });
  expect(await states()).toEqual(['paused']);
  await page.getByRole('button', { name: 'Jalankan animasi' }).click();
  expect(await states()).toEqual(['running']);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await states()).toEqual(['mati']);
  await expect(page.getByRole('button', { name: 'Jeda animasi' })).toBeHidden();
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
  await expect(page.getByRole('link', { name: 'Buka log' })).toBeVisible();
  expect((await page.goto('/ngawur'))!.status()).toBe(404);
  // Bukitnya cuma satu, dan langitnya menyambung sampai footer.
  await expect(page.locator('.fill-hill')).toHaveCount(1);
  expect(await page.evaluate(() => document.querySelector('footer')!.getBoundingClientRect().top - document.querySelector('.state-page')!.getBoundingClientRect().bottom)).toBeCloseTo(0, 0);
});

test('halaman yang gagal dimuat menampilkan 500, dan bisa dicoba lagi', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.route('**/api/v1/projects', (route) => route.fulfill({ status: 500, json: { error: { message: 'rahasia dapur' } } }));
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Profil' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Ada yang rusak di server' })).toBeVisible();
  await expect(page.getByText('rahasia dapur')).toHaveCount(0);
  await page.unroute('**/api/v1/projects');
  await page.getByRole('button', { name: 'Coba lagi' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Profil' })).toBeVisible();
});

test('halaman yang lambat menampilkan kerangka dulu', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.route('**/api/v1/tags', async (route) => { await new Promise((done) => setTimeout(done, 1500)); await route.continue(); });
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Log' }).click();
  await expect(page.getByRole('status').getByText('Sebentar, lagi dibuka...')).toBeAttached();
  await expect(page.getByRole('heading', { level: 1, name: 'Log' })).toBeVisible();
});

test('admin meminta login, dan kembali ke halaman yang dituju', async ({ page }) => {
  await page.goto('/admin/profil');
  await expect(page.getByRole('heading', { level: 1, name: 'Login dulu, ya' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/admin/masuk?ke=%2Fadmin%2Fprofil');

  // Jawaban login ditiru, karena yang diperiksa hanya ke mana orang dibawa setelahnya.
  await page.route('**/api/v1/auth/login', (route) => route.fulfill({ status: 200, json: {} }));
  for (const [asked, opened] of [['/admin/profil', '/admin/profil'], ['//jahat.example', '/admin'], ['https://jahat.example/admin', '/admin']]) {
    await page.goto(`/admin/masuk?ke=${encodeURIComponent(asked!)}`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page).toHaveURL(opened!);
  }
});

test.describe('layar pembuka', () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  const splash = '.splash';

  test('tampil sekali, lalu membuka halamannya', async ({ page }) => {
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.locator(splash)).toBeVisible();
    const scroll = () => page.evaluate(() => getComputedStyle(document.documentElement).overflowY);
    expect(await scroll()).toBe('hidden');
    await expect(page.locator(splash)).toHaveCount(0, { timeout: 10_000 });
    expect(await scroll()).not.toBe('hidden');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator(splash)).toHaveCount(0);
  });

  test('papan nama dan kalender baru muncul setelah layarnya terbuka, juga saat dilewati', async ({ page }) => {
    const starts = () => page.evaluate(() => document.getAnimations().filter((a) => ['sign', 'pop-in', 'rise-in'].includes((a as CSSAnimation).animationName)).map((a) => Number(a.effect!.getTiming().delay)));
    await page.goto('/', { waitUntil: 'networkidle' });
    const delays = await starts();
    expect(delays.length).toBeGreaterThan(28);
    expect(Math.min(...delays)).toBeGreaterThan(2700);
    // Dibaca di saat yang sama dengan tombolnya, karena ayunannya bisa keburu selesai kalau komputernya sedang sibuk.
    const skipped = await page.evaluate(() => new Promise<{ opened: number; swinging: number }>((done) => {
      addEventListener('keydown', () => done({
        opened: Number(document.querySelector('.splash')!.getAnimations()[0]!.currentTime),
        swinging: document.getAnimations().filter((a) => ['sign', 'pop-in', 'rise-in'].includes((a as CSSAnimation).animationName)).length,
      }), { once: true });
      dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    }));
    // Dilewati berarti layarnya langsung terbuka, dan papan namanya masih akan berayun.
    expect(skipped.opened).toBeGreaterThanOrEqual(2700);
    expect(skipped.swinging).toBeGreaterThan(0);
    await expect(page.locator(splash)).toHaveCount(0, { timeout: 10_000 });
    expect(await starts()).toEqual([]);
  });

  test('tetap terbuka tanpa JavaScript', async ({ browser }) => {
    const page = await (await browser.newContext({ javaScriptEnabled: false, storageState: { cookies: [], origins: [] } })).newPage();
    await page.goto('/');
    await expect(page.locator(splash)).toBeHidden({ timeout: 10_000 });
    expect(await page.locator('html').evaluate((html) => getComputedStyle(html).overflowY)).not.toBe('hidden');
  });

  test('dilewati di admin dan saat pengunjung mengurangi gerak', async ({ page }) => {
    await page.goto('/admin/masuk');
    await expect(page.locator(splash)).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.context().clearCookies();
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.locator(splash).evaluateAll((nodes) => nodes.every((node) => getComputedStyle(node).display === 'none'))).toBe(true);
  });
});

test('setiap halaman punya awan yang bisa dijeda', async ({ page }) => {
  for (const path of ['/', '/arsip', '/mading', '/profil', '/proyek', '/versi', '/ngawur']) {
    await page.goto(path);
    await expect(page.locator('.sky-cloud:visible, .header-clouds:visible').first(), path).toBeVisible();
  }
});

test('bintang hanya ada di tema gelap, dan berhenti saat animasi dijeda', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('.stars').first()).toBeHidden();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('.stars').first()).toBeVisible();
  const states = () => page.evaluate(() => [...new Set(document.getAnimations().filter((a) => (a as CSSAnimation).animationName === 'twinkle').map((a) => a.playState))]);
  expect(await states()).toEqual(['running']);
  await page.getByRole('button', { name: 'Jeda animasi' }).click();
  await expect.poll(states).toEqual(['paused']);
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

test('menu berisi Beranda, Log, Mading, dan Profil, dan alamat lama Tentang dialihkan', async ({ page }) => {
  await page.goto('/tentang');
  await expect(page).toHaveURL('/profil');
  await expect(page.getByRole('navigation', { name: 'Utama' }).getByRole('link')).toHaveText(['Beranda', 'Log', 'Mading', 'Profil']);
});

test('beranda berisi log, dan Profil berisi portofolio', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/^db-log, log harian \S+$/);
  for (const name of ['Catatan terbaru', 'Galeri gambar']) await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  await page.getByRole('link', { name: 'Proyek dan pengalaman' }).click();
  await expect(page).toHaveURL('/profil');
  // Barisan tanda di kaki paspor panjang, jadi jangan sampai melebarkan kartunya di HP.
  // Diukur tanpa putaran animasinya.
  expect(await page.locator('.animate-toss').evaluate((card) => (card as HTMLElement).offsetWidth <= card.parentElement!.clientWidth && card.parentElement!.getBoundingClientRect().right <= innerWidth)).toBe(true);
  for (const name of ['Proyek Pilihan', 'Pengalaman kerja']) await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
  expect(await page.getByRole('region', { name: 'Proyek Pilihan' }).getByRole('heading', { level: 3 }).count()).toBeLessThanOrEqual(3);
  const project = page.getByRole('region', { name: 'Proyek Pilihan' }).getByRole('link').first();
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
  for (const path of ['/', '/proyek', '/arsip', '/mading', '/catatan/contoh-latihan-garis-lengkung', '/profil', '/admin/masuk']) {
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

test('galeri tersusun rapat tanpa gambar yang bertumpuk', async ({ page }) => {
  await page.goto('/galeri', { waitUntil: 'networkidle' });
  const boxes = await page.getByRole('region', { name: 'Gambar' }).getByRole('listitem').evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON() as DOMRect));
  expect(boxes.length).toBeGreaterThan(2);
  // Seluruh gambar bisa diklik, bukan hanya judulnya.
  const first = page.getByRole('region', { name: 'Gambar' }).getByRole('listitem').first();
  await first.scrollIntoViewIfNeeded();
  expect(await first.evaluate((item) => { const { left, top, width } = item.getBoundingClientRect(); return Boolean(document.elementFromPoint(left + width / 2, top + 30)?.closest('a')); })).toBe(true);
  const columns = new Map<number, DOMRect[]>();
  for (const box of boxes) columns.set(Math.round(box.left), [...(columns.get(Math.round(box.left)) ?? []), box]);
  expect(columns.size).toBe(page.viewportSize()!.width < 1024 ? 2 : 3);
  for (const column of columns.values()) {
    column.sort((a, b) => a.top - b.top).slice(1).forEach((box, i) => {
      const gap = box.top - column[i]!.bottom;
      expect(gap).toBeGreaterThanOrEqual(6);
      expect(gap).toBeLessThanOrEqual(32);
    });
  }
});

test('beranda menampilkan cuplikan galeri yang ringkas dan pintu ke rak buku', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const gallery = page.getByRole('region', { name: 'Galeri gambar' });
  const items = gallery.getByRole('listitem');
  const phone = page.viewportSize()!.width < 1024;
  const boxes = await items.evaluateAll((all) => all.map((item) => item.getBoundingClientRect().toJSON() as DOMRect));
  expect(boxes.length).toBeGreaterThan(0);
  expect(boxes.length).toBeLessThanOrEqual(6);
  expect(new Set(boxes.map(({ top }) => Math.round(top))).size).toBeLessThanOrEqual(phone ? 2 : 1);
  expect((await gallery.boundingBox())!.height).toBeLessThan(phone ? 560 : 420);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('link', { name: 'Rak Buku' }).click();
  await expect(page).toHaveURL('/rak');
  await page.getByRole('link', { name: 'Kembali' }).click();
  await expect(page).toHaveURL('/');
});

test('bukit tidak menutupi isi di layar yang sangat lebar', async ({ page }) => {
  for (const width of [390, 1512, 2560, 3840]) {
    await page.setViewportSize({ width, height: 1400 });
    for (const path of ['/', '/profil']) {
      await page.goto(path);
      const covered = await page.locator('main > section:first-child').evaluate((section) => {
        const hill = section.querySelector(':scope > svg:last-child')!;
        const top = hill.querySelector('path')!.getBoundingClientRect().top;
        return Math.max(...[...section.querySelectorAll(':scope > .shell > *')].map((box) => box.getBoundingClientRect().bottom)) - top;
      });
      expect(covered, `${path} ${width}`).toBeLessThanOrEqual(0);
    }
  }
});

test('semua pohon menancap di tanah', async ({ page }) => {
  await page.goto('/');
  // Pangkal batang harus berada di dalam bukit atau rumput, bukan di atas langit.
  const floating = await page.locator('footer svg:has(g[transform])').evaluate((svg: SVGSVGElement) => {
    const grounds = [...svg.querySelectorAll('path')];
    return [...svg.querySelectorAll<SVGGElement>('g[transform]')].filter((tree) => {
      const { e: x, f: y, d: size } = tree.transform.baseVal.consolidate()!.matrix;
      const base = new DOMPoint(x, y + 2 * size);
      return !grounds.some((ground) => (ground.compareDocumentPosition(tree) & Node.DOCUMENT_POSITION_FOLLOWING) && ground.isPointInFill(base));
    }).length;
  });
  expect(floating).toBe(0);
});

test('tombol semua catatan ada juga di bawah daftar dan membuka log dari atas', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const region = page.getByRole('region', { name: 'Catatan terbaru' });
  const buttons = region.getByRole('link', { name: /^Buka semua \d+ catatan$/ });
  await expect(buttons).toHaveCount(2);
  const list = (await region.getByRole('list').first().boundingBox())!;
  expect((await buttons.last().boundingBox())!.y).toBeGreaterThan(list.y + list.height);
  await buttons.last().click();
  await expect(page).toHaveURL('/arsip');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});

test('isi polaroid kecil tidak miring sendiri saat disorot', async ({ page }) => {
  await page.goto('/arsip', { waitUntil: 'networkidle' });
  // Catatan tanpa foto, jadi polaroidnya berisi ikon kategori.
  const row = page.getByRole('listitem').filter({ has: page.locator('.polaroid-mini svg') }).first();
  await row.hover();
  const tilts = () => row.locator('.polaroid-mini *').evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node)).filter((s) => !['none', '0deg'].includes(s.rotate) || s.transform !== 'none').length);
  await page.waitForTimeout(400);
  expect(await tilts()).toBe(0);
});

test('riwayat versi terbuka dari footer', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const link = page.getByRole('contentinfo').getByRole('link', { name: /^Riwayat Versi \(\d+\.\d+\.\d+\)$/ });
  const version = (await link.innerText()).match(/[\d.]+/)![0];
  await link.click();
  await expect(page).toHaveURL('/versi');
  await expect(page.getByRole('heading', { level: 1, name: 'Riwayat Versi' })).toBeVisible();
  await expect(page.locator('main ol > li').first()).toContainText(version);
  await expect(page.locator('main ol > li').first()).toContainText('Versi sekarang');
});

test('footer memuat tautan dari profil dan RSS di setiap halaman', async ({ page, request }) => {
  const { data } = await (await request.get('/api/v1/profile')).json();
  expect(data.links.length).toBeGreaterThan(0);
  for (const path of ['/', '/arsip']) {
    await page.goto(path);
    const list = page.getByRole('contentinfo').getByRole('list', { name: 'Tautan' });
    for (const { label, url } of data.links) await expect(list.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', url);
    await expect(page.getByRole('contentinfo')).toContainText(/© 20\d{2} db-log/);
    await expect(list.getByRole('link', { name: 'RSS' })).toHaveAttribute('href', '/rss.xml');
  }
});

test('kontak di Profil hanya lewat LinkedIn', async ({ page, request }) => {
  const { data } = await (await request.get('/api/v1/profile')).json() as { data: { links: { url: string }[] } };
  await page.goto('/profil');
  const contact = page.getByRole('region', { name: 'Hubungi aku lewat LinkedIn' });
  await expect(contact.getByRole('link')).toHaveCount(1);
  await expect(contact.getByRole('link', { name: 'Buka LinkedIn' })).toHaveAttribute('href', data.links.find(({ url }) => url.includes('linkedin.com'))!.url);
});

test('tanggal dengan banyak catatan menampilkan daftarnya', async ({ page, isMobile }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const day = page.getByRole('table').getByRole('button', { name: /, \d+ catatan, / }).last();
  const list = page.locator('[popover]:popover-open');
  await day.scrollIntoViewIfNeeded();
  if (isMobile) await day.tap();
  else {
    await day.hover();
    await expect(list).toBeVisible();
    // Mouse yang keluar menutupnya lagi.
    await page.mouse.move(2, 2);
    await expect(list).toHaveCount(0);
    await day.focus();
    await page.keyboard.press('Enter');
  }
  await expect(list).toBeVisible();
  const box = (await list.boundingBox())!;
  const view = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(view.width);
  await page.keyboard.press('Escape');
  await expect(list).toHaveCount(0);
  if (isMobile) await day.tap(); else await day.click();
  await list.getByRole('link').first().click();
  await expect(page).toHaveURL(/\/catatan\//);
});

test('daftar Log digulir di dalam kotak, memudar di bawah, dan ingat posisinya saat kembali', async ({ page }) => {
  await page.goto('/arsip', { waitUntil: 'networkidle' });
  const box = page.getByRole('region', { name: 'Daftar catatan' });
  await expect(box).toHaveAttribute('data-below', 'true');
  expect((await box.boundingBox())!.height).toBeLessThanOrEqual(page.viewportSize()!.height * 0.76);
  await box.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await expect(box).not.toHaveAttribute('data-below');
  await expect(box).toHaveAttribute('data-above', 'true');
  await box.evaluate((el) => el.scrollTo(0, 500));
  await page.waitForTimeout(300);
  await box.getByRole('link').nth(4).click();
  await expect(page).toHaveURL(/\/catatan\//);
  await page.goBack();
  await expect.poll(() => box.evaluate((el) => el.scrollTop)).toBeGreaterThan(400);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('daftar Log menampilkan potongan isi catatan', async ({ page, request }) => {
  const { data } = await (await request.get('/api/v1/entries')).json() as { data: { title: string; preview: string }[] };
  const entry = data.find(({ preview }) => preview)!;
  await page.goto('/arsip', { waitUntil: 'networkidle' });
  await expect(page.locator('#hasil').getByText(entry.preview, { exact: true }).first()).toBeAttached();
});

test('pindah halaman dan filter di Log selalu mulai dari atas daftar', async ({ page }) => {
  await page.goto('/arsip', { waitUntil: 'networkidle' });
  const box = page.getByRole('region', { name: 'Daftar catatan' });
  const top = () => box.evaluate((el) => el.scrollTop);
  const toEnd = async () => { await box.evaluate((el) => el.scrollTo(0, el.scrollHeight)); await expect(box).not.toHaveAttribute('data-below'); };
  for (const [nav, link, url] of [['Halaman, bawah', 'Halaman berikutnya', /halaman=2/], ['Halaman, atas', 'Halaman berikutnya', /halaman=3/], ['Kategori', 'Kode', /kategori=/]] as const) {
    await toEnd();
    await page.getByRole('navigation', { name: nav }).getByRole('link', { name: link }).click();
    await expect(page).toHaveURL(url);
    await page.waitForTimeout(500);
    expect(await top()).toBe(0);
  }
});

test('menggulir daftar Log merapikan halamannya, dan tidak menggesernya saat mentok', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'memakai roda mouse');
  await page.goto('/arsip', { waitUntil: 'networkidle' });
  const box = page.getByRole('region', { name: 'Daftar catatan' });
  const area = (await box.boundingBox())!;
  await page.mouse.move(area.x + 300, area.y + 60);
  await page.mouse.wheel(0, 200);
  await expect(page.getByRole('navigation', { name: 'Halaman, bawah' })).toBeInViewport({ ratio: 1 });
  await page.waitForTimeout(700);
  const before = await page.evaluate(() => scrollY);
  await box.evaluate((el) => el.scrollTo(0, el.scrollHeight));
  await page.mouse.move(area.x + 300, 400);
  await page.waitForTimeout(300);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => scrollY)).toBe(before);
  await box.evaluate((el) => el.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.mouse.wheel(0, -600);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(before);
});

test('nomor halaman ada di atas dan bawah daftar, sampai halaman terakhir', async ({ page }) => {
  await page.goto('/arsip', { waitUntil: 'networkidle' });
  const upper = page.getByRole('navigation', { name: 'Halaman, atas' });
  const lower = page.getByRole('navigation', { name: 'Halaman, bawah' });
  await expect(lower.getByRole('link', { name: 'Halaman berikutnya' })).toBeVisible();
  await upper.getByRole('link', { name: /, terakhir$/ }).click();
  await expect(page).toHaveURL(/halaman=\d+#hasil$/);
  await expect(upper.getByRole('link', { name: 'Halaman berikutnya' })).toHaveCount(0);
  await expect(upper).toBeInViewport();
  await lower.getByRole('link', { name: 'Halaman 1, pertama' }).click();
  await expect(page).toHaveURL(/\/arsip#hasil$/);
  await expect(upper).toBeInViewport();
});

test('grafik jam muncul di tanggalnya dan di catatan ngoding hari itu', async ({ page, request, isMobile }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('td[aria-current=date]')).toContainText('hari ini');
  await expect(page.getByRole('heading', { name: /7 hari terakhir/ })).toHaveCount(0);
  const { data: entries } = await (await request.get('/api/v1/entries?category=kode&per_page=100')).json();
  const entry = entries.find(({ slug }: { slug: string }) => slug.startsWith('ngoding-'));
  const { data: days } = await (await request.get(`/api/v1/daily-hours?month=${entry.entry_date.slice(0, 7)}`)).json();
  expect(days.some(({ date }: { date: string }) => date === entry.entry_date)).toBe(true);
  const cell = page.locator('td').filter({ has: page.locator(`a[href="/catatan/${entry.slug}"]`) }).getByRole('button');
  await cell.scrollIntoViewIfNeeded();
  if (isMobile) await cell.tap(); else await cell.click();
  const list = page.locator('[popover]:popover-open');
  await expect(list).toContainText(/(Sekitar|Ngoding) .*(jam|menit)/);
  await expect(list.locator('[data-bar=coding]')).toHaveCount(24);
  const box = (await list.boundingBox())!;
  const view = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(view.width);
  expect(box.y + box.height).toBeLessThanOrEqual(view.height);
  await list.locator(`a[href="/catatan/${entry.slug}"]`).click();
  await page.getByText('Lihat angkanya').click();
  await expect(page.getByRole('columnheader', { name: 'Ngoding' })).toBeVisible();
});

test('cuaca tampil kalau sumbernya menjawab', async ({ page, request }) => {
  const { data } = await (await request.get('/api/v1/weather')).json() as { data: { humidity: number } | null };
  await page.goto('/');
  const weather = page.getByRole('region', { name: 'Cuaca Sukodono, Sidoarjo' });
  if (!data) return expect(weather).toHaveCount(0);
  await expect(weather).toContainText(/Lembap\d+%/);
  await expect(weather).toContainText(/Terbit\d\d\.\d\d/);
});
