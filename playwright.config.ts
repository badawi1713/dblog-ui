import { defineConfig } from '@playwright/test';

const { hostname } = new URL(process.env.E2E_BASE_URL ?? 'http://localhost:5173');
// Layar pembuka dan panduan Mading dianggap sudah pernah tampil, supaya tidak menunda setiap tes. Tesnya sendiri memakai cookie kosong.
const seen = { cookies: ['pembuka', 'panduan-mading'].map((name) => ({ name, value: '1', domain: hostname, path: '/', expires: -1, httpOnly: false, secure: false, sameSite: 'Lax' as const })), origins: [] };

// Butuh API dan website yang sedang berjalan, dengan database khusus uji. Lihat README.
export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  reporter: 'line',
  use: { baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173', channel: 'chrome', ignoreHTTPSErrors: process.env.E2E_SELF_SIGNED === '1', locale: 'id-ID', storageState: seen, trace: 'retain-on-failure' },
  projects: [
    { name: 'login', testMatch: 'login.setup.ts' },
    { name: 'desktop', dependencies: ['login'], use: { viewport: { width: 1280, height: 800 } } },
    { name: 'hp', dependencies: ['login'], use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
});
