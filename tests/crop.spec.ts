import { expect, type Locator, type Page, test } from '@playwright/test';

test.use({ storageState: 'test-results/admin.json' });

/** Foto 800x400: kiri merah, kanan biru. */
const pickPhoto = async (page: Page, dialog: Locator) => {
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [800, 400];
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#f00'; context.fillRect(0, 0, 400, 400);
    context.fillStyle = '#00f'; context.fillRect(400, 0, 400, 400);
    return canvas.toDataURL('image/png').split(',')[1]!;
  });
  await dialog.getByLabel('File gambar').setInputFiles({ name: 'dua-warna.png', mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') });
  await expect(dialog.getByAltText('Preview gambar yang dipilih')).toBeVisible();
};
const colorAt = (image: Locator, x: number) => image.evaluate(async (el: HTMLImageElement, at) => {
  await el.decode();
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [el.naturalWidth, el.naturalHeight];
  const context = canvas.getContext('2d')!;
  context.drawImage(el, 0, 0);
  const [r, , b] = context.getImageData(Math.floor(el.naturalWidth * at), 10, 1, 1).data;
  return r! > b! ? 'merah' : 'biru';
}, x);

test('cover dipotong 1:1, digeser, dan hanya bagian di dalam bingkai yang tersimpan', async ({ page }) => {
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Pilih cover' }).click();
  const dialog = page.getByRole('dialog', { name: 'Gambar cover' });
  await pickPhoto(page, dialog);
  await dialog.getByRole('button', { name: '1:1' }).click();
  const frame = dialog.getByRole('group', { name: /Bingkai crop/ });
  const photo = (await dialog.getByAltText('Preview gambar yang dipilih').boundingBox())!;
  const before = (await frame.boundingBox())!;
  expect(Math.abs(before.width - before.height)).toBeLessThan(2);

  // Digeser jauh ke kanan, tapi tetap berhenti di tepi foto.
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  await page.mouse.down();
  await page.mouse.move(before.x + 900, before.y + before.height / 2, { steps: 5 });
  await page.mouse.up();
  const after = (await frame.boundingBox())!;
  expect(Math.abs(after.x + after.width - photo.x - photo.width)).toBeLessThan(2);
  expect(await dialog.evaluate((el) => [...el.querySelectorAll('div')].some((div) => getComputedStyle(div).overflowX === 'auto' && div.scrollWidth > div.clientWidth))).toBe(false);

  await dialog.getByLabel('Keterangan gambar').fill('Potongan kanan');
  await dialog.getByRole('button', { name: 'Upload gambar' }).click();
  await expect(dialog).toBeHidden();
  const cover = page.getByAltText('Potongan kanan');
  await expect(cover).toHaveAttribute('width', '400');
  await expect(cover).toHaveAttribute('height', '400');
  expect(await colorAt(cover, 0.05)).toBe('biru');
});

test('foto di editor dipotong bebas lewat sudut dan tombol panah', async ({ page }) => {
  await page.goto('/admin/catatan/baru', { waitUntil: 'networkidle' });
  await page.getByRole('toolbar').getByRole('button', { name: 'Gambar', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Sisipkan gambar' });
  await pickPhoto(page, dialog);
  await dialog.getByRole('button', { name: 'Bebas' }).click();
  const corner = dialog.getByRole('button', { name: 'Ubah ukuran dari sudut kanan bawah' });
  const box = (await corner.boundingBox())!;
  await page.mouse.move(box.x + 22, box.y + 22);
  await page.mouse.down();
  // Jauh melewati sudut kiri atas, jadi berhenti di ukuran terkecil: 15% dari 800x400.
  await page.mouse.move(box.x - 900, box.y - 900, { steps: 5 });
  await page.mouse.up();
  await corner.press('ArrowRight');
  await dialog.getByLabel('Keterangan gambar').fill('Potongan kecil');
  await dialog.getByRole('button', { name: 'Upload gambar' }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole('button', { name: 'Markdown', exact: true }).click();
  await expect(page.getByRole('textbox', { name: 'Isi' })).toHaveValue(/!\[Potongan kecil\]\(\/api\/v1\/media\/[0-9a-f-]+#136x60\)/);
});
