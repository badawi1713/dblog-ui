import { createServerFn } from '@tanstack/react-start';
import { getCookie } from '@tanstack/react-start/server';

export type Theme = 'terang' | 'gelap';
export const THEME_COOKIE = 'tema';
export const MOTION_COOKIE = 'gerak';
export const SOUND_COOKIE = 'suara';
/** Tanpa masa berlaku, jadi hilang saat browser ditutup. */
export const SPLASH_COOKIE = 'pembuka';
export const GUIDE_COOKIE = 'panduan-mading';

/** Dibaca saat server berjalan, bukan saat build, jadi satu image bisa dipakai di domain mana pun. */
export const getConfig = createServerFn({ method: 'GET' }).handler(() => {
  const theme = getCookie(THEME_COOKIE);
  const paused = getCookie(MOTION_COOKIE) === 'jeda';
  const siteUrl = process.env.SITE_URL ?? 'http://localhost:5173';
  const id = process.env.UMAMI_WEBSITE_ID;
  return {
    siteUrl,
    umami: id ? { id, host: new URL('/umami', siteUrl).href } : null,
    theme: theme === 'terang' || theme === 'gelap' ? (theme as Theme) : null,
    paused,
    silent: getCookie(SOUND_COOKIE) === 'mati',
    splash: !paused && getCookie(SPLASH_COOKIE) === undefined,
  };
});
