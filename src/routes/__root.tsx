import '@fontsource-variable/hanken-grotesk/wght.css';
import '@fontsource-variable/newsreader/wght.css';
import '@fontsource-variable/newsreader/wght-italic.css';
import '@fontsource-variable/vollkorn/wght.css';
import { createRootRoute, HeadContent, Outlet, Scripts, useLocation } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { SiteShell } from '~/components/site-shell';
import { getConfig } from '~/lib/config';
import { site } from '~/lib/site';
import '~/styles.css';

export const Route = createRootRoute({
  loader: () => getConfig(),
  staleTime: Infinity,
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: site.name },
      { name: 'theme-color', content: '#f6f1e2', media: '(prefers-color-scheme: light)' },
      { name: 'theme-color', content: '#0b1a11', media: '(prefers-color-scheme: dark)' },
    ],
    links: [
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'alternate', type: 'application/rss+xml', title: site.name, href: '/rss.xml' },
    ],
  }),
  shellComponent: Document,
  component: Root,
});

function Root() {
  const isAdmin = useLocation({ select: (l) => l.pathname.startsWith('/admin') });
  const { umami } = Route.useLoaderData();
  if (isAdmin) return <Outlet />;
  return (
    <SiteShell>
      <Outlet />
      {umami && <script defer src="/pelacak.js" data-website-id={umami.id} data-host-url={umami.host} data-do-not-track="true" />}
    </SiteShell>
  );
}

function Document({ children }: { children: ReactNode }) {
  const theme = Route.useLoaderData({ select: (config) => config?.theme }) ?? undefined;
  return (
    // Tema bisa diganti di browser sebelum React siap, jadi perbedaan atribut di sini wajar.
    <html lang="id" data-theme={theme} suppressHydrationWarning>
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}
