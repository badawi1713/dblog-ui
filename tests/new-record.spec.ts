import { expect, test } from '@playwright/test';

test.use({ storageState: 'test-results/admin.json' });

for (const { kind, path, api, label, empty } of [
  { kind: 'catatan', path: '/admin/catatan/baru', api: 'entries', label: 'Judul', empty: 'Judulnya belum diisi.' },
  { kind: 'proyek', path: '/admin/proyek/baru', api: 'projects', label: 'Nama proyek', empty: 'Nama proyeknya belum diisi.' },
]) {
  test(`form ${kind} baru terkunci sampai halaman editnya siap`, async ({ page }, info) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    // Data halaman editnya dibuat lambat, supaya sela pindah halamannya terlihat.
    await page.route(`**/api/v1/admin/${api}/*`, async (route) => { await new Promise((done) => setTimeout(done, 800)); await route.continue(); });
    const title = page.getByRole('textbox', { name: label });
    const save = page.getByRole('button', { name: 'Simpan', exact: true });
    await title.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText(empty)).toBeVisible();
    // Gagal disimpan: formnya terbuka lagi dan keyboard tetap di judul.
    await expect(title).toBeFocused();
    const name = `Kunci ${kind} ${info.project.name} ${Date.now()}`;
    await title.fill(name);
    await save.click();
    await expect(page.locator('form[inert]')).toHaveCount(1);
    await page.keyboard.type('hilang');
    await expect(page).toHaveURL(new RegExp(`${path.replace('baru', '')}[0-9a-f-]{36}`));
    await expect(save).toBeEnabled();
    await expect(page.locator('form[inert]')).toHaveCount(0);
    await expect(title).toHaveValue(name);
    await title.fill(`${name} diedit`);
    await save.click();
    await expect(page.locator('.save-bar').getByRole('status')).toHaveText('Tersimpan.');
    await expect(title).toHaveValue(`${name} diedit`);
    await page.reload({ waitUntil: 'networkidle' });
    await expect(title).toHaveValue(`${name} diedit`);
  });
}
