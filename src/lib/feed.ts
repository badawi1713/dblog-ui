import { apiFetch, type EntrySummary, type Page } from './api';

/** Mengambil semua halaman catatan publik, dengan batas supaya sitemap tidak tumbuh tanpa akhir. */
export async function allPublicEntries(maxPages = 50): Promise<EntrySummary[]> {
  const first = await apiFetch<Page<EntrySummary>>('/entries?per_page=100');
  const entries = [...first.data];
  for (let page = 2; page <= Math.min(first.meta.last_page, maxPages); page += 1) {
    entries.push(...(await apiFetch<Page<EntrySummary>>(`/entries?per_page=100&page=${page}`)).data);
  }
  return entries;
}

export const xml = (body: string, type: string) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}`, {
  headers: { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'public, max-age=300' },
});
