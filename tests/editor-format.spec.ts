import { expect, test } from '@playwright/test';

test.use({ storageState: 'test-results/admin.json' });

test('stabilo dan kartu lokasi tampil di Preview, dan stabilo bertahan bolak-balik mode', async ({ page }) => {
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  const mode = (name: string) => page.getByRole('button', { name, exact: true }).click();
  const field = page.getByRole('textbox', { name: 'Isi' });
  await mode('Markdown');
  await field.fill('Kopinya enak\n\n[Kopi Senja](https://maps.app.goo.gl/contoh)');
  await mode('Visual');
  await page.locator('.tiptap').getByText('Kopinya enak').dblclick({ position: { x: 20, y: 10 } });
  await page.getByRole('toolbar').getByRole('button', { name: 'Stabilo' }).click();
  await page.getByRole('group', { name: 'Warna stabilo' }).getByRole('button', { name: 'Pink' }).click();
  await mode('Markdown');
  await expect(field).toHaveValue(/^=={pink}Kopinya== enak\n\n\[Kopi Senja\]\(https:\/\/maps\.app\.goo\.gl\/contoh\)$/);
  await mode('Preview');
  await expect(page.locator('.prose mark.mark-pink')).toHaveText('Kopinya');
  await expect(page.locator('.place-card').getByRole('link', { name: /Kopi Senja/ })).toHaveAttribute('href', 'https://maps.app.goo.gl/contoh');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
