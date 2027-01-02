import { createFileRoute } from '@tanstack/react-router';
import { apiFetch, type ProjectSummary } from '~/lib/api';
import { allPublicEntries, xml } from '~/lib/feed';
import { escapeXml } from '~/lib/seo';

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: async () => {
        const base = process.env.SITE_URL ?? 'http://localhost:5173';
        const url = (path: string, modified?: string) =>
          `<url><loc>${escapeXml(new URL(path, base).href)}</loc>${modified ? `<lastmod>${modified}</lastmod>` : ''}</url>`;
        const [entries, projects, years, shelf] = await Promise.all([allPublicEntries(), apiFetch<{ data: ProjectSummary[] }>('/projects'), apiFetch<{ data: number[] }>('/recap'), apiFetch<{ data: unknown[] }>('/bookshelf')]);
        return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[
          url('/'), url('/proyek'), url('/arsip'), url('/galeri'), url('/mading'), url('/profil'), url('/versi'), ...(entries.some((e) => e.category.slug === 'gym') ? [url('/gym')] : []), ...(shelf.data.length > 0 ? [url('/rak')] : []), ...years.data.map((year) => url(`/rekap/${year}`)), ...projects.data.map((p) => url(`/proyek/${p.slug}`, p.updated_at)), ...entries.map((e) => url(`/catatan/${e.slug}`, e.updated_at)),
        ].join('')}</urlset>`, 'application/xml');
      },
    },
  },
});
