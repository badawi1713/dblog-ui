import { createServerFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';

export type Theme = 'terang' | 'gelap';
export const THEME_COOKIE = 'tema';
export const MOTION_COOKIE = 'gerak';

/** Dibaca saat server berjalan, bukan saat build, jadi satu image bisa dipakai di domain mana pun. */
export const getConfig = createServerFn({ method: 'GET' }).handler(() => {
  const theme = getCookie(THEME_COOKIE);
  const siteUrl = process.env.SITE_URL ?? 'http://localhost:5173';
  const id = process.env.UMAMI_WEBSITE_ID;
  return {
    siteUrl,
    umami: id ? { id, host: new URL('/umami', siteUrl).href } : null,
    theme: theme === 'terang' || theme === 'gelap' ? (theme as Theme) : null,
    paused: getCookie(MOTION_COOKIE) === 'jeda',
  };
});
