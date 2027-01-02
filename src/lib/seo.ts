import type { EntryDetail, Goal, Profile } from './api';
import { formatRupiah, goalPercent, savingTip } from './goal';
import { mediaUrl } from './api';
import { plainText } from './markdown';
import { site } from './site';

/** Alamat website dimuat sekali oleh route paling atas, lalu dibaca halaman lain dari sini. */
export function siteUrlOf(matches: readonly { loaderData?: unknown }[]): string {
  return (matches[0]?.loaderData as { siteUrl?: string } | undefined)?.siteUrl ?? 'http://localhost:5173';
}

export interface Meta { title: string; description: string; path: string; image?: string; /** Gambar 1200x630 yang dibuat khusus untuk pratinjau. */ card?: boolean; type?: 'website' | 'article' }

export function pageHead(siteUrl: string, { title, description, path, image, card = false, type = 'website' }: Meta) {
  const url = new URL(path, siteUrl).href;
  const fullTitle = path === '/' ? title : `${title} | ${site.name}`;
  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:type', content: type },
      { property: 'og:url', content: url },
      { property: 'og:site_name', content: site.name },
      { property: 'og:locale', content: 'id_ID' },
      { name: 'twitter:card', content: image ? 'summary_large_image' : 'summary' },
      ...(image ? [{ property: 'og:image', content: new URL(image, siteUrl).href }] : []),
      ...(image && card ? [{ property: 'og:image:type', content: 'image/jpeg' }, { property: 'og:image:width', content: '1200' }, { property: 'og:image:height', content: '630' }, { property: 'og:image:alt', content: title }] : []),
    ],
    links: [{ rel: 'canonical', href: url }],
  };
}

/** Hitungan pendek dari isi kartunya. Alamatnya jadi berubah saat isinya berubah, supaya aplikasi chat mengambil gambar baru. */
export const versionOf = (value: unknown) => [...JSON.stringify(value)].reduce((sum, letter) => (Math.imul(sum, 31) + letter.charCodeAt(0)) >>> 0, 7).toString(36);

export function goalHead(siteUrl: string, goal: Goal, today: string) {
  const { id, name, price, saved, target_at, bought, cover } = goal;
  const tip = savingTip(goal, today)?.amounts.filter(({ unit }) => unit !== 'minggu').map(({ unit, amount }) => `${formatRupiah(amount)} per ${unit}`).join(' atau ');
  return pageHead(siteUrl, {
    title: `Target beli: ${name}`,
    description: bought ? `Sudah terbeli, harganya ${formatRupiah(price)}.` : `Tertabung ${formatRupiah(saved)} dari ${formatRupiah(price)}, ${goalPercent(goal)}%.${tip ? ` Nabung ${tip} biar sampai tepat waktu.` : ''}`,
    path: `/mading?target=${id}`,
    image: `/api/v1/goals/${id}/card?v=${versionOf([name, price, saved, target_at, bought, cover?.id, today])}`,
    card: true,
  });
}

/** "<" diganti supaya isi yang memuat </script> tidak bisa menutup blok ini. */
const jsonLdScript = (value: object) => ({ type: 'application/ld+json', children: JSON.stringify(value).replaceAll('<', '\\u003c') });

export const personJsonLd = (siteUrl: string, profile: Profile) => jsonLdScript({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: siteUrl,
  ...(profile.headline ? { jobTitle: profile.headline } : {}),
  ...(profile.photo ? { image: new URL(mediaUrl(profile.photo.id), siteUrl).href } : {}),
  sameAs: profile.links.map((link) => link.url).filter((url) => url.startsWith('http')),
});

export function entryHead(siteUrl: string, entry: EntryDetail) {
  const description = entry.excerpt || plainText(entry.body_md) || site.description;
  const path = `/catatan/${entry.slug}`;
  const image = entry.cover ? mediaUrl(entry.cover.id) : undefined;
  // Waktu ubahnya ikut di alamat, supaya aplikasi chat mengambil gambar baru setelah catatannya diedit.
  const card = `/api/v1/entries/${encodeURIComponent(entry.slug)}/card?v=${Date.parse(entry.updated_at)}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: entry.title,
    description,
    datePublished: entry.published_at,
    dateModified: entry.updated_at,
    inLanguage: 'id',
    mainEntityOfPage: new URL(path, siteUrl).href,
    author: { '@type': 'Person', name: site.owner, url: siteUrl },
    ...(image ? { image: new URL(image, siteUrl).href } : {}),
  };
  return {
    ...pageHead(siteUrl, { title: entry.title, description, path, type: 'article', image: card, card: true }),
    scripts: [jsonLdScript(jsonLd)],
  };
}

const XML: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
export const escapeXml = (text: string) =>
  // oxlint-disable-next-line no-control-regex -- karakter kontrol tidak sah di XML
  text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"']/g, (c) => XML[c]!);
