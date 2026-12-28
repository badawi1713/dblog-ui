import { expect, test } from '@playwright/test';

const sprite = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

test.use({ storageState: 'test-results/admin.json' });

test('memilih Pokémon dengan pratinjau, lalu mengirim nomornya', async ({ page }) => {
  await page.route('**/api/v1/pokedex', (route) => route.fulfill({ json: { data: [{ number: 6, name: 'Charizard' }, { number: 122, name: 'Mr Mime' }] } }));
  await page.route('**/api/v1/pokedex/122', (route) => route.fulfill({ json: { data: { number: 122, name: 'Mr. Mime', types: ['psychic', 'fairy'], stats: [40, 45, 65, 100, 120, 90], genders: ['male', 'female'], sprite, sprite_female: null } } }));
  const sent: unknown[] = [];
  // Penuh atau tidaknya tim diperiksa server, jadi di sini jawabannya ditiru.
  await page.route('**/api/v1/admin/team', (route) => {
    if (route.request().method() !== 'POST') return route.continue();
    sent.push(route.request().postDataJSON());
    return route.fulfill({ status: 422, json: { error: { code: 'VALIDATION_FAILED', message: 'Belum tersimpan.', details: { number: ['Timmu sudah penuh 6. Hapus satu dulu.'] }, request_id: 'x' } } });
  });
  await page.goto('/admin/tim/baru', { waitUntil: 'networkidle' });
  const pokemon = page.getByLabel('Pokémon', { exact: true });
  await pokemon.fill('Mr. Mime');
  await expect(page.getByRole('img', { name: 'Mr. Mime' })).toBeVisible();
  await expect(page.getByRole('list', { name: 'Tipe' })).toHaveText('PsikisPeri');
  await page.getByRole('radio', { name: 'Betina' }).check();
  await page.getByLabel('Julukan').fill('Badut');
  await page.getByLabel('Level').fill('30');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByText('Timmu sudah penuh 6.')).toBeVisible();
  await expect(pokemon).toHaveAttribute('aria-invalid', 'true');
  expect(sent).toEqual([{ number: 122, gender: 'female', nickname: 'Badut', level: 30, reason: '' }]);
});

test('menyisipkan Pokémon ke isi Log', async ({ page }) => {
  await page.route('**/api/v1/pokedex/25', (route) => route.fulfill({ json: { data: { number: 25, name: 'Pikachu', types: ['electric'], stats: [35, 55, 40, 50, 50, 90], genders: ['male', 'female'], sprite, sprite_female: null } } }));
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByRole('toolbar', { name: 'Format tulisan' }).getByRole('button', { name: 'Pokémon' }).click();
  const dialog = page.getByRole('dialog', { name: 'Sisipkan Pokémon' });
  await expect(dialog.getByRole('button', { name: 'Sisipkan' })).toBeDisabled();
  await dialog.getByLabel('Pokémon', { exact: true }).fill('25');
  await dialog.getByRole('button', { name: 'Sisipkan' }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'Markdown' }).click();
  await expect(page.getByRole('textbox', { name: 'Isi' })).toHaveValue(/!\[Pikachu\]\(\/api\/v1\/pokedex\/25\/sprite#96x96\)/);
});
