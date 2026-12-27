import type { EntryDetail } from './api';
import { mediaUrl } from './api';
import { plainText } from './markdown';
import { site } from './site';

/** Alamat website dimuat sekali oleh route paling atas, lalu dibaca halaman lain dari sini. */
export function siteUrlOf(matches: readonly { loaderData?: unknown }[]): string {
  return (matches[0]?.loaderData as { siteUrl?: string } | undefined)?.siteUrl ?? 'http://localhost:5173';
}

export interface Meta { title: string; description: string; path: string; image?: string; type?: 'website' | 'article' }

export function pageHead(siteUrl: string, { title, description, path, image, type = 'website' }: Meta) {
  const url = new URL(path, siteUrl).href;
  const fullTitle = path === '/' ? `${site.name}: log harian` : `${title} | ${site.name}`;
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
    ],
    links: [{ rel: 'canonical', href: url }],
  };
}

export function entryHead(siteUrl: string, entry: EntryDetail) {
  const description = entry.excerpt || plainText(entry.body_md) || site.description;
  const path = `/catatan/${entry.slug}`;
  const image = entry.cover ? mediaUrl(entry.cover.id) : undefined;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: entry.title,
    description,
    datePublished: entry.published_at,
    dateModified: entry.updated_at,
    inLanguage: 'id',
    mainEntityOfPage: new URL(path, siteUrl).href,
    author: { '@type': 'Person', name: site.name, url: siteUrl },
    ...(image ? { image: new URL(image, siteUrl).href } : {}),
  };
  return {
    ...pageHead(siteUrl, { title: entry.title, description, path, type: 'article', ...(image ? { image } : {}) }),
    // "<" diganti supaya judul berisi </script> tidak bisa menutup blok ini.
    scripts: [{ type: 'application/ld+json', children: JSON.stringify(jsonLd).replaceAll('<', '\\u003c') }],
  };
}

const XML: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
export const escapeXml = (text: string) =>
  // oxlint-disable-next-line no-control-regex -- karakter kontrol tidak sah di XML
  text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"']/g, (c) => XML[c]!);
