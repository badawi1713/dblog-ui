import { expect, test } from '@playwright/test';

test.use({ storageState: 'test-results/admin.json' });

test('dialog form menjaga tulisan yang belum disimpan, dan mengembalikan fokus ke daftar', async ({ page }) => {
  await page.goto('/admin/pengalaman', { waitUntil: 'networkidle' });
  const add = page.getByRole('link', { name: 'Tambah pengalaman' });
  await add.focus();
  await page.keyboard.press('Enter');
  const form = page.getByRole('dialog', { name: 'Pengalaman baru' });
  await expect(form).toBeVisible();
  await expect(page).toHaveURL('/admin/pengalaman/baru');

  // Tanpa perubahan, Escape langsung menutup.
  await page.keyboard.press('Escape');
  await expect(form).toBeHidden();
  await expect(page).toHaveURL('/admin/pengalaman');
  await expect(add).toBeFocused();

  await add.click();
  await form.getByLabel('Posisi').fill('Belum jadi');
  const warning = page.getByRole('dialog', { name: 'Belum disimpan, nih' });
  // Escape berkali-kali tidak boleh membuang tulisannya.
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press('Escape');
    await expect(warning).toBeVisible();
    await warning.getByRole('button', { name: 'Lanjut edit' }).click();
    await expect(warning).toBeHidden();
    await expect(form.getByLabel('Posisi')).toHaveValue('Belum jadi');
  }
  await form.getByRole('button', { name: 'Simpan' }).click();
  await expect(form.getByLabel('Tempat')).toBeFocused();
  await form.getByRole('button', { name: 'Tutup dialog' }).click();
  await warning.getByRole('button', { name: 'Keluar tanpa simpan' }).click();
  await expect(page).toHaveURL('/admin/pengalaman');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('data yang sudah dihapus dijelaskan di dialog', async ({ page }) => {
  await page.goto('/admin/pengalaman/01900000-0000-7000-8000-000000000000');
  const missing = page.getByRole('dialog', { name: 'Datanya nggak ketemu' });
  await missing.getByRole('button', { name: 'Kembali ke daftar' }).click();
  await expect(page).toHaveURL('/admin/pengalaman');
  await expect(missing).toBeHidden();
});

test('Ganti Password ada di atas halaman Profil', async ({ page }) => {
  await page.goto('/admin/profil', { waitUntil: 'networkidle' });
  await expect(page.getByRole('button', { name: 'Ganti Password' })).toBeInViewport();
});
