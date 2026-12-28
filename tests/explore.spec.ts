import { expect, test } from '@playwright/test';

test('kalender beranda bisa pindah bulan sampai catatan tertua', async ({ page, request }) => {
  const { data: months } = await (await request.get('/api/v1/archive-months')).json() as { data: { month: string }[] };
  await page.goto('/', { waitUntil: 'networkidle' });
  const title = page.locator('#bulan-log');
  const now = await title.textContent();
  await page.getByRole('link', { name: 'Bulan sebelumnya' }).click();
  await expect(page).toHaveURL(/\/\?bulan=20\d{2}-\d{2}$/);
  await expect(title).not.toHaveText(now!);
  // Pindah bulan tidak menggulir halamannya, dan bulan bawaan kembali ke alamat yang bersih.
  await page.getByRole('link', { name: 'Bulan berikutnya' }).click();
  await expect(page).toHaveURL('/');
  await expect(title).toHaveText(now!);

  await page.goto(`/?bulan=${months.at(-1)!.month}`);
  await expect(page.getByRole('link', { name: 'Bulan sebelumnya' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Bulan berikutnya' })).toBeVisible();
  // Di luar jangkauan kembali ke bulan bawaan.
  await page.goto('/?bulan=2001-01');
  await expect(title).toHaveText(now!);
});

test('catatan punya tautan ke catatan lain di kategorinya', async ({ page, request }) => {
  const { data } = await (await request.get('/api/v1/entries/contoh-deadlift-ringan/neighbors')).json() as { data: { older: { title: string; slug: string } } };
  await page.goto('/catatan/contoh-deadlift-ringan', { waitUntil: 'networkidle' });
  const nav = page.getByRole('navigation', { name: /^Catatan .+ lainnya$/ });
  await nav.getByRole('link', { name: data.older.title }).click();
  await expect(page).toHaveURL(`/catatan/${data.older.slug}`);
  await nav.getByRole('link', { name: 'Contoh: deadlift ringan' }).click();
  await expect(page).toHaveURL('/catatan/contoh-deadlift-ringan');
});

test('kalender di samping catatan menandai harinya dan membuka hari lain', async ({ page, isMobile }) => {
  await page.goto('/catatan/contoh-deadlift-ringan', { waitUntil: 'networkidle' });
  const calendar = page.getByRole('complementary', { name: 'Desember 2026' });
  if (isMobile) { await expect(calendar).toBeHidden(); return; }
  await expect(calendar.locator('[aria-current=date]')).toHaveText('24, catatan ini');
  await calendar.getByRole('link', { name: /^20 Desember, / }).click();
  await expect(calendar.locator('[aria-current=date]')).toContainText('20');
});

test('rekap terbuka dari beranda, dan tahun kosong menjawab 404', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Wrapped 2026' }).click();
  await expect(page).toHaveURL('/rekap/2026');
  await expect(page.getByRole('heading', { level: 1, name: 'Wrapped 2026' })).toBeVisible();
  await expect(page.getByRole('list').filter({ has: page.getByRole('heading', { level: 3 }) }).first().getByRole('heading', { level: 3 })).toHaveCount(12);
  await page.getByRole('link', { name: 'Desember', exact: true }).click();
  await expect(page).toHaveURL('/arsip?bulan=2026-12');
  for (const path of ['/rekap/2001', '/rekap/abc', '/rekap/2026x']) expect((await page.goto(path))!.status(), path).toBe(404);
});

const session = (date: string, weight: number, reps = 10) => ({ date, slug: `gym-${date}`, sets: 3, weight, reps });
const squat = [session('2026-03-01', 20), session('2026-04-01', 42.5), session('2026-05-01', 40)];
const pullUp = [session('2026-03-01', 60), session('2026-04-01', 40), session('2026-05-01', 45)];

// Jawabannya ditiru, supaya angkanya pasti dan catatan tes lain tidak ikut terhitung.
test('progres gym menampilkan grafik gerakan yang dipilih', async ({ page }) => {
  await page.route('**/api/v1/gym-progress', (route) => route.fulfill({ json: { data: [
    { name: 'Squat', assisted: false, sessions: squat, best: squat[1] }, { name: 'Pull Up (Assisted)', assisted: true, sessions: pullUp, best: pullUp[1] },
  ] } }));
  await page.goto('/arsip?kategori=gym', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Lihat progres gym' }).click();
  const chart = page.locator('#grafik');
  await expect(chart).toContainText('Bebannya dari 20 kg jadi 40 kg, dalam 3 latihan.');
  await expect(chart).toContainText('Rekor: 42,5 kg, 10 repetisi');
  await expect(chart.locator('[data-point]')).toHaveCount(3);
  // Selama transisi halaman, mouse belum sampai ke grafiknya.
  await expect(async () => {
    await chart.locator('svg').scrollIntoViewIfNeeded();
    const plot = (await chart.locator('svg').boundingBox())!;
    await page.mouse.move(plot.x + 40, plot.y + 20);
    await page.mouse.move(plot.x + 2, plot.y + 20);
    await expect(chart).toContainText('Set terberat: 20 kg, 10 repetisi', { timeout: 500 });
  }).toPass({ timeout: 8_000 });

  await page.getByRole('link', { name: /^Pull Up/ }).focus();
  await page.keyboard.press('Enter');
  await expect(chart.getByRole('heading')).toHaveText('Pull Up (Assisted)');
  await expect(chart).toContainText('Makin kecil bantuannya, makin kuat.');
  await expect(chart.getByRole('heading')).toBeInViewport();
  await chart.getByText('Lihat semua latihannya').click();
  await expect(chart.getByRole('row')).toHaveCount(4);
  expect(await chart.locator('.scroll-area').evaluate((box) => box.clientHeight)).toBeLessThanOrEqual(320);
});

test('progres gym tanpa catatan menjelaskan keadaannya', async ({ page }) => {
  await page.route('**/api/v1/gym-progress', (route) => route.fulfill({ json: { data: [] } }));
  await page.goto('/arsip?kategori=gym', { waitUntil: 'networkidle' });
  await page.getByRole('link', { name: 'Lihat progres gym' }).click();
  await expect(page.getByText('Belum ada catatan gym yang bisa dihitung.')).toBeVisible();
});

test('Hari ini, dulu hanya tampil kalau ada catatannya', async ({ page, request }) => {
  const heading = page.getByRole('heading', { level: 2, name: 'Hari ini, dulu' });
  const { data } = await (await request.get('/api/v1/entries?per_page=1')).json();
  let past: unknown[] = [];
  await page.route('**/api/v1/on-this-day?*', (route) => route.fulfill({ json: { data: past } }));
  const openHome = async () => {
    await page.goto('/versi', { waitUntil: 'networkidle' });
    await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Beranda' }).click();
    await expect(page.locator('#judul-jurnal')).toBeVisible();
  };
  await openHome();
  await expect(heading).toHaveCount(0);
  past = data;
  await openHome();
  await expect(heading).toBeVisible();
});

test('halaman baru tidak melebar di semua ukuran layar', async ({ page }) => {
  for (const width of [360, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ['/', '/rekap/2026', '/gym', '/catatan/contoh-deadlift-ringan']) {
      await page.goto(path);
      const size = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, below: document.documentElement.scrollHeight - Math.round(document.querySelector('footer')!.getBoundingClientRect().bottom + scrollY) }));
      expect(size.wide, `${path} ${width}`).toBeLessThanOrEqual(0);
      // Tidak ada ruang kosong di bawah footer.
      expect(size.below, `${path} ${width}`).toBeLessThanOrEqual(1);
    }
  }
});

test('kartu perkenalan dan bintang diam saat bulannya punya jumlah minggu berbeda', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  const look = async (month: string) => {
    await page.goto(`/?bulan=${month}`, { waitUntil: 'networkidle' });
    return {
      weeks: await page.getByRole('table').locator('tbody tr').count(),
      still: await page.evaluate(() => [document.querySelector('h1')!, ...document.querySelectorAll('main .stars > span')].map((node) => Math.round(node.getBoundingClientRect().top + scrollY))),
    };
  };
  const august = await look('2026-08');
  const december = await look('2026-12');
  expect(august.weeks).toBe(6);
  expect(december.weeks).toBe(5);
  expect(august.still.length).toBeGreaterThan(5);
  expect(december.still).toEqual(august.still);
});
