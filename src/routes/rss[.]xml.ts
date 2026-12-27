import { createFileRoute } from '@tanstack/react-router';
import { apiFetch, type EntrySummary, type Page } from '~/lib/api';
import { xml } from '~/lib/feed';
import { escapeXml } from '~/lib/seo';
import { site } from '~/lib/site';

export const Route = createFileRoute('/rss.xml')({
  server: {
    handlers: {
      GET: async () => {
        const base = process.env.SITE_URL ?? 'http://localhost:5173';
        const { data } = await apiFetch<Page<EntrySummary>>('/entries?per_page=30');
        const items = data.map((entry) => {
          const link = escapeXml(new URL(`/catatan/${entry.slug}`, base).href);
          return `<item><title>${escapeXml(entry.title)}</title><link>${link}</link><guid>${link}</guid><description>${escapeXml(entry.excerpt)}</description>${entry.published_at ? `<pubDate>${new Date(entry.published_at).toUTCString()}</pubDate>` : ''}</item>`;
        });
        return xml(`<rss version="2.0"><channel><title>${escapeXml(site.name)}</title><link>${escapeXml(base)}</link><description>${escapeXml(site.description)}</description><language>id</language>${items.join('')}</channel></rss>`, 'application/rss+xml');
      },
    },
  },
});
