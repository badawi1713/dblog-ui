import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/robots.txt')({
  server: {
    handlers: {
      GET: () => new Response(
        `User-agent: *\nDisallow: /admin\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', process.env.SITE_URL ?? 'http://localhost:5173').href}\n`,
        { headers: { 'content-type': 'text/plain; charset=utf-8' } },
      ),
    },
  },
});
