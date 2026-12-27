import { expect, test } from '@playwright/test';
import { totp } from './totp';

const need = (name: string) => process.env[name] ?? (() => { throw new Error(`${name} belum diisi`); })();

test('masuk sebagai admin', async ({ page }) => {
  await page.goto('/admin', { waitUntil: 'networkidle' });
  await expect(page).toHaveURL('/admin/masuk');

  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByText('Kata sandi wajib diisi.')).toBeVisible();
  await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true');

  await page.getByLabel('Email').fill(need('E2E_EMAIL'));
  await page.getByLabel('Kata sandi').fill('salah');
  await page.getByLabel('Kode authenticator').fill('000000');
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByRole('alert')).toContainText('tidak cocok');

  await page.getByLabel('Kata sandi').fill(need('E2E_PASSWORD'));
  // Kode yang sudah dipakai ditolak, jadi tunggu kode berikutnya kalau tes ini baru saja dijalankan.
  await expect(async () => {
    await page.getByLabel('Kode authenticator').fill(totp(need('E2E_TOTP_SECRET')));
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page).toHaveURL('/admin', { timeout: 3_000 });
  }).toPass({ intervals: [16_000], timeout: 40_000 });
  await page.context().storageState({ path: 'test-results/admin.json' });
});
test.setTimeout(60_000);
