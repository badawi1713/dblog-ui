import '@fontsource-variable/baloo-2/wght.css';
import '@fontsource-variable/nunito/wght.css';
import '@fontsource-variable/nunito/wght-italic.css';
import { createRootRoute, HeadContent, Outlet, Scripts, useLocation } from '@tanstack/react-router';
import { type ReactNode, useCallback, useState } from 'react';
import { SiteShell } from '~/components/site-shell';
import { Splash } from '~/components/splash';
import { apiFetch, type Profile } from '~/lib/api';
import { getConfig } from '~/lib/config';
import { site } from '~/lib/site';
import '~/styles.css';

export const Route = createRootRoute({
  loader: async () => {
    // Tautan di footer hanya pelengkap, jadi halaman tetap terbuka kalau profilnya gagal dimuat.
    const [config, links] = await Promise.all([
      getConfig(),
      apiFetch<{ data: Profile | null }>('/profile').then(({ data }) => data?.links ?? [], () => []),
    ]);
    return { ...config, links };
  },
  staleTime: Infinity,
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { title: site.name },
      { name: 'theme-color', content: '#bfe6ea', media: '(prefers-color-scheme: light)' },
      { name: 'theme-color', content: '#1b3350', media: '(prefers-color-scheme: dark)' },
    ],
    links: [
      { rel: 'icon', href: site.icon, type: 'image/svg+xml' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'alternate', type: 'application/rss+xml', title: site.name, href: '/rss.xml' },
    ],
  }),
  shellComponent: Document,
  component: Root,
});

function Root() {
  const isAdmin = useLocation({ select: (l) => l.pathname.startsWith('/admin') });
  const { umami, links, splash } = Route.useLoaderData();
  // Hanya saat website pertama dibuka. Pindah dari admin ke website tidak memutarnya lagi.
  const [opening, setOpening] = useState(splash && !isAdmin);
  const opened = useCallback(() => setOpening(false), []);
  if (isAdmin) return <Outlet />;
  return (
    <SiteShell profileLinks={links}>
      {opening && <Splash onDone={opened} />}
      <Outlet />
      {umami && <script defer src="/pelacak.js" data-website-id={umami.id} data-host-url={umami.host} data-do-not-track="true" />}
    </SiteShell>
  );
}

function Document({ children }: { children: ReactNode }) {
  const theme = Route.useLoaderData({ select: (config) => config?.theme }) ?? undefined;
  const paused = Route.useLoaderData({ select: (config) => config?.paused });
  const silent = Route.useLoaderData({ select: (config) => config?.silent });
  return (
    // Tema bisa diganti di browser sebelum React siap, jadi perbedaan atribut di sini wajar.
    <html lang="id" data-theme={theme} data-motion={paused ? 'jeda' : undefined} data-suara={silent ? 'mati' : undefined} suppressHydrationWarning>
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}
