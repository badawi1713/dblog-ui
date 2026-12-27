import { expect, test } from '@playwright/test';

test.use({ storageState: 'test-results/admin.json' });

test('perubahan di admin muncul di Aktivitas, dan tiap data menampilkan waktunya', async ({ page }, info) => {
  const company = `Uji ${info.project.name} ${Date.now()}`;
  await page.goto('/admin/pengalaman', { waitUntil: 'networkidle' });
  const { id } = await page.evaluate(async (name) => {
    const send = async (method: string, path: string, body: object) => (await (await fetch(`/api/v1/admin/experiences${path}`, { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })).json()).data;
    return send('POST', '', { company: name, role: 'Kasir', started: '2020-01' });
  }, company);
  await page.goto(`/admin/pengalaman/${id}`, { waitUntil: 'networkidle' });
  await expect(page.getByText(/^Dibuat \d+ \S+ 20\d{2}, \d{2}\.\d{2} oleh \S+@\S+$/)).toBeVisible();
  await page.getByLabel('Posisi').fill('Manajer');
  await page.getByRole('button', { name: 'Simpan' }).click();
  await expect(page.getByRole('status')).toHaveText('Tersimpan.');

  await page.goto('/admin/pengalaman');
  await expect(page.getByRole('listitem').filter({ hasText: company })).toContainText(/Dibuat .+ oleh .+@.+Diubah .+ oleh .+@/);

  await page.getByRole('link', { name: 'Aktivitas' }).click();
  if (page.viewportSize()!.width < 640) await page.getByLabel('Jenis', { exact: true }).selectOption('Pengalaman');
  else await page.getByRole('navigation', { name: 'Jenis data' }).getByRole('link', { name: 'Pengalaman' }).click();
  const row = page.getByRole('main').locator('ol > li').filter({ hasText: company }).first();
  await expect(row).toContainText(`Mengubah pengalaman Manajer, ${company}`);
  await expect(row).toContainText('dari Kasir jadi Manajer');
  await expect(row).toContainText('demo@example.test');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.evaluate((target) => fetch(`/api/v1/admin/experiences/${target}`, { method: 'DELETE' }), id);
});
