import { expect, test } from '@playwright/test';
import { totp } from './totp';

const need = (name: string) => process.env[name] ?? (() => { throw new Error(`${name} belum diisi`); })();

test('masuk sebagai admin', async ({ page }) => {
  await page.goto('/admin', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { level: 1, name: 'Login dulu, ya' })).toBeVisible();
  await page.getByRole('link', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/admin\/masuk/);

  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByText('Password-nya belum diisi.')).toBeVisible();
  await expect(page.getByLabel('Email')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Email')).toBeFocused();

  const password = page.getByLabel('Password', { exact: true });
  await page.getByRole('button', { name: 'Lihat password' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Sembunyikan password' }).click();
  await expect(password).toHaveAttribute('type', 'password');

  await page.getByLabel('Email').fill(need('E2E_EMAIL'));
  await page.getByLabel('Password', { exact: true }).fill('salah');
  await page.getByLabel('Kode authenticator').fill('000000');
  await page.getByRole('button', { name: 'Masuk' }).click();
  await expect(page.getByRole('alert')).toContainText('nggak cocok');
  await expect(password).toBeFocused();
  await expect(page.getByLabel('Kode authenticator')).toHaveValue('');

  await page.getByLabel('Password', { exact: true }).fill(need('E2E_PASSWORD'));
  // Kode yang sudah dipakai ditolak, jadi tunggu kode berikutnya kalau tes ini baru saja dijalankan.
  await expect(async () => {
    await page.getByLabel('Kode authenticator').fill(totp(need('E2E_TOTP_SECRET')));
    await page.getByRole('button', { name: 'Masuk' }).click();
    await expect(page).toHaveURL('/admin', { timeout: 3_000 });
  }).toPass({ intervals: [16_000], timeout: 40_000 });
  await page.context().storageState({ path: 'test-results/admin.json' });
});
test.setTimeout(60_000);
