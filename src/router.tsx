import { createRouter } from '@tanstack/react-router';
import { createIsomorphicFn, getGlobalStartContext } from '@tanstack/react-start';
import { ErrorPage, NotFoundPage } from './components/page-states';
import { DetailSkeleton } from './components/skeletons';
import { routeTree } from './routeTree.gen';

const getNonce = createIsomorphicFn()
  .server(() => (getGlobalStartContext() as { nonce?: string } | undefined)?.nonce)
  .client((): string | undefined => undefined);

export function getRouter() {
  const nonce = getNonce();
  return createRouter({
    routeTree,
    ...(nonce ? { ssr: { nonce } } : {}),
    scrollRestoration: true,
    // Tanpa ini posisi kotak gulir di halaman lama disalin ke halaman baru. Tombol kembali tetap mengembalikan posisinya.
    scrollToTopSelectors: ['[data-scroll-restoration-id]'],
    // Pindah halaman memudar halus. Filter, pencarian, dan admin tetap berganti seketika.
    defaultViewTransition: {
      types: ({ fromLocation, toLocation, pathChanged }) =>
        fromLocation && pathChanged && ![fromLocation, toLocation].some(({ pathname }) => pathname.startsWith('/admin')) ? ['halaman'] : false,
    },
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    defaultErrorComponent: ErrorPage,
    defaultNotFoundComponent: NotFoundPage,
    defaultPendingComponent: DetailSkeleton,
    // Halaman yang cepat terbuka tidak sempat menampilkan kerangka, dan yang lambat tidak berkedip.
    defaultPendingMs: 300,
    defaultPendingMinMs: 400,
  });
}

declare module '@tanstack/react-router' {
  interface Register { router: ReturnType<typeof getRouter> }
}
