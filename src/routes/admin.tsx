import { createFileRoute, Link, Outlet, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { AdminSkeleton } from '~/components/skeletons';
import { ErrorPage } from '~/components/page-states';
import { ThemeToggle } from '~/components/theme-toggle';
import { ApiError, apiFetch } from '~/lib/api';
import { site } from '~/lib/site';

export const Route = createFileRoute('/admin')({
  // Halaman admin hanya dirender di browser, jadi isinya tidak pernah ikut di HTML dari server.
  ssr: false,
  // Galat 401 menampilkan halaman "Login dulu", lihat components/page-states.tsx.
  beforeLoad: async () => { await apiFetch('/auth/me'); },
  // Jumlah catatan yang menunggu review tampil di menu, supaya tidak ada yang terlewat.
  loader: async () => ({ waiting: await apiFetch<{ counts: { menunggu: number } }>('/admin/board/notes').then(({ counts }) => counts.menunggu).catch(() => 0) }),
  head: () => ({ meta: [{ title: `Admin | ${site.name}` }, { name: 'robots', content: 'noindex, nofollow' }] }),
  pendingComponent: AdminSkeleton,
  // Kerangka admin belum ada saat ini, jadi rumputnya diteruskan sampai bawah layar.
  errorComponent: ({ error }) => <main className="min-h-dvh bg-grass"><ErrorPage error={error} /></main>,
  component: AdminLayout,
});

const menu = [
  { to: '/admin', label: 'Catatan', exact: true },
  { to: '/admin/kategori', label: 'Kategori', exact: false },
  { to: '/admin/proyek', label: 'Proyek', exact: false },
  { to: '/admin/pengalaman', label: 'Pengalaman', exact: false },
  { to: '/admin/mading', label: 'Mading', exact: false },
  { to: '/admin/profil', label: 'Profil', exact: false },
  { to: '/admin/aktivitas', label: 'Aktivitas', exact: false },
] as const;

function AdminLayout() {
  const router = useRouter();
  const { waiting } = Route.useLoaderData();
  const [failed, setFailed] = useState(false);
  async function logout() {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) return setFailed(true);
    }
    await router.navigate({ to: '/admin/masuk' });
  }
  return (
    <div className="min-h-dvh pb-16">
      <header className="shell flex min-h-16 flex-wrap items-center justify-between gap-x-4">
        <nav aria-label="Admin" className="order-last -mx-2.5 w-full lg:order-0 lg:mx-0 lg:w-auto">
          <ul className="flex flex-wrap">
            {menu.map(({ to, label, exact }) => (
              <li key={to}><Link to={to} activeOptions={{ exact, includeSearch: false }} className="flex min-h-11 items-center px-2.5 font-bold sm:px-3 sm:text-lg hover:text-primary aria-[current=page]:text-primary aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"><span>{label}{to === '/admin/mading' && waiting > 0 && <span className="ml-1.5 inline-block rounded-pill bg-primary px-2 text-sm leading-6 text-on-primary">{waiting}<span className="sr-only"> menunggu review</span></span>}</span></Link></li>
            ))}
          </ul>
        </nav>
        <div className="flex ml-auto items-center gap-1 lg:ml-0">
          <Link to="/" className="flex min-h-11 items-center px-3 text-muted hover:text-ink">Lihat Website</Link>
          <button type="button" onClick={logout} className="min-h-11 px-3 text-muted hover:text-ink">Keluar</button>
          <ThemeToggle />
        </div>
      </header>
      {failed && <p role="alert" className="shell text-danger">Kamu belum keluar, karena servernya nggak menjawab. Cek internetmu, lalu coba lagi.</p>}
      <main className="shell pt-6"><Outlet /></main>
    </div>
  );
}
