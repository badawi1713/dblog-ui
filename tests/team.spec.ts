import { expect, test } from '@playwright/test';

// PokeAPI ditiru, supaya tes tidak bergantung pada layanan orang lain.
const sprite = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const charizard = { number: 6, dex: 6, name: 'Charizard', types: ['fire', 'flying'], stats: [78, 84, 78, 109, 85, 100], sprite };
const butterfree = { number: 12, dex: 12, name: 'Butterfree', types: ['bug', 'flying'], stats: [60, 45, 50, 90, 80, 70], sprite };
const member = (pokemon: object, position: number, rest = {}) => ({ ...pokemon, id: `01900000-0000-7000-8000-00000000000${position}`, position, nickname: '', gender: null, level: null, reason: '', updated_at: '2026-12-28T00:00:00.000Z', ...rest });

test('tim Pokémon tampil di Profil, lengkap dengan statistik dan hak ciptanya', async ({ page }) => {
  await page.route('**/api/v1/team', (route) => route.fulfill({ json: { data: [member(charizard, 1, { nickname: 'Oren', gender: 'male', level: 72, reason: 'Teman sejak lama.' }), member(butterfree, 2)] } }));
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Profil' }).click();
  const team = page.getByRole('region', { name: 'Tim Pokémon-ku' });
  await expect(team).toContainText('Paling waspada kalau ketemu tipe Batu');
  await expect(team.getByRole('heading', { level: 3 })).toHaveText(['OrenJantan', 'Butterfree']);
  await expect(team).toContainText('Charizard, #0006, Lv. 72');
  await expect(team.getByRole('img', { name: 'Charizard' })).toBeVisible();
  await expect(team).toContainText('The Pokémon Company');
  await team.getByText('Lihat Stats').first().click();
  await expect(team.getByRole('definition').nth(3)).toHaveText('109');
  // Di paspor cukup sprite-nya. Statistiknya terbuka saat ditekan, dan Escape menutupnya.
  const button = page.getByRole('list', { name: 'Tim Pokémon' }).getByRole('button', { name: 'Oren, lihat stats' });
  // Kursor yang diam bisa berada di atas kotak lain setelah halamannya bergeser, lalu kotak itu terbuka dan menutup yang ini.
  await page.mouse.move(0, 0);
  await button.press('Enter');
  const stats = page.getByRole('group', { name: 'Oren, lihat stats' });
  await expect(stats).toContainText('Charizard, #0006, Lv. 72');
  await expect(stats).toContainText('Speed100');
  await page.keyboard.press('Escape');
  await expect(stats).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('Pokémon shiny ditandai ikon, bukan kata di depan namanya', async ({ page }) => {
  const shiny = { ...charizard, number: 20006, name: 'Shiny Charizard' };
  await page.route('**/api/v1/team', (route) => route.fulfill({ json: { data: [member(shiny, 1, { gender: 'male' }), member(shiny, 2, { nickname: 'Oren' }), member(butterfree, 3)] } }));
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Profil' }).click();
  const team = page.getByRole('region', { name: 'Tim Pokémon-ku' });
  await expect(team.getByRole('heading', { level: 3 })).toHaveText(['CharizardShinyJantan', 'OrenShiny', 'Butterfree']);
  await expect(team.getByTitle('Shiny')).toHaveCount(2);
  await expect(team).toContainText('Charizard, #0006');
});

test('Profil tanpa tim tidak menampilkan bagian kosong', async ({ page }) => {
  await page.route('**/api/v1/team', (route) => route.fulfill({ json: { data: [] } }));
  await page.goto('/mading', { waitUntil: 'networkidle' });
  await page.getByRole('navigation', { name: 'Utama' }).getByRole('link', { name: 'Profil' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Profil' })).toBeVisible();
  await expect(page.getByText('Tim Pokémon-ku')).toHaveCount(0);
});
