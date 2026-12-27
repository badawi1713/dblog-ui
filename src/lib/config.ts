import { createServerFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';

export type Theme = 'terang' | 'gelap';
export const THEME_COOKIE = 'tema';

/** Dibaca saat server berjalan, bukan saat build, jadi satu image bisa dipakai di domain mana pun. */
export const getConfig = createServerFn({ method: 'GET' }).handler(() => {
  const theme = getCookie(THEME_COOKIE);
  const { UMAMI_SCRIPT_URL: src, UMAMI_WEBSITE_ID: id, SITE_URL } = process.env;
  return {
    siteUrl: SITE_URL ?? 'http://localhost:5173',
    umami: src && id ? { src, id } : null,
    theme: theme === 'terang' || theme === 'gelap' ? (theme as Theme) : null,
  };
});
