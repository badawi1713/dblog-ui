import { expect, test } from '@playwright/test';

test.use({ storageState: 'test-results/admin.json' });
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const sprite = '/api/v1/pokedex/25/sprite#96x96';

test('gambar di editor bisa diubah ukuran, dirapikan, dan dipindah', async ({ page }) => {
  await page.route('**/api/v1/pokedex/25/sprite', (route) => route.fulfill({ contentType: 'image/png', body: png }));
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  const mode = (name: string) => page.getByRole('button', { name, exact: true }).click();
  const markdown = page.getByRole('textbox', { name: 'Isi' });
  const source = async () => { await mode('Markdown'); const text = await markdown.inputValue(); await mode('Visual'); return text; };
  await mode('Markdown');
  await markdown.fill(`Satu\n\n![Pikachu](${sprite})\n\nDua\n\nTiga`);
  await mode('Visual');
  const image = page.locator('.tiptap').getByRole('img', { name: 'Pikachu' });
  await image.click();
  await page.getByRole('button', { name: 'Rata tengah' }).click();
  await expect(page.getByRole('button', { name: 'Rata tengah' })).toHaveAttribute('aria-pressed', 'true');

  // Menyeret bulatan di sudut.
  const before = (await image.boundingBox())!;
  const handle = (await page.locator('.editor-image-handle').boundingBox())!;
  await page.mouse.move(handle.x + 22, handle.y + 22);
  await page.mouse.down();
  await page.mouse.move(handle.x + 62, handle.y + 40, { steps: 5 });
  await page.mouse.up();
  // Di tengah, gambarnya melebar ke dua sisi.
  await expect.poll(async () => Math.abs((await image.boundingBox())!.width - before.width - 80)).toBeLessThan(6);
  await page.getByRole('button', { name: 'Pindah ke bawah' }).click();
  const moved = await source();
  expect(moved).toMatch(/^Satu\n\nDua\n\n!\[Pikachu\]\(\/api\/v1\/pokedex\/25\/sprite#96x96-\d+-tengah\)\n\nTiga$/);

  await image.click();
  await page.getByRole('button', { name: 'Pindah ke bawah' }).click();
  await expect(page.getByRole('button', { name: 'Pindah ke bawah' })).toBeDisabled();
  await page.getByRole('button', { name: 'Kecilkan' }).click();
  await mode('Preview');
  await expect(page.locator('.prose img')).toHaveCSS('margin-left', /[1-9]/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('gambar diseret ke paragraf lain, bukan dianggap file baru', async ({ page }, info) => {
  test.skip(info.project.name === 'hp', 'di layar sentuh pakai tombol panah');
  await page.route('**/api/v1/pokedex/25/sprite', (route) => route.fulfill({ contentType: 'image/png', body: png }));
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Markdown', exact: true }).click();
  const markdown = page.getByRole('textbox', { name: 'Isi' });
  await markdown.fill(`![Pikachu](${sprite})\n\nSatu\n\nDua`);
  await page.getByRole('button', { name: 'Visual', exact: true }).click();
  const image = (await page.locator('.tiptap').getByRole('img', { name: 'Pikachu' }).boundingBox())!;
  const last = (await page.locator('.tiptap').getByText('Dua').boundingBox())!;
  await page.mouse.move(image.x + 40, image.y + 40);
  await page.mouse.down();
  await page.mouse.move(last.x + 40, last.y + 10, { steps: 6 });
  await page.mouse.move(last.x + 40, last.y + last.height - 1, { steps: 3 });
  await page.mouse.up();
  await expect(page.getByRole('dialog', { name: 'Sisipkan gambar' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Markdown', exact: true }).click();
  expect((await markdown.inputValue()).trimEnd()).toBe(`Satu\n\nDua\n\n![Pikachu](${sprite})`);
});
