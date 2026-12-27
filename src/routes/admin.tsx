import { createFileRoute, Link, Outlet, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { AdminBack, AdminBottomNav, AdminTopNav } from '~/components/admin-nav';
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
    // Ruang bawahnya setinggi menu HP, supaya baris terakhir tidak tertutup.
    <div className="min-h-dvh pb-[calc(6rem+env(safe-area-inset-bottom))] has-[form_.save-bar]:pb-0 lg:pb-16">
      <header className="shell flex min-h-14 items-center justify-between gap-x-4 lg:min-h-16">
        <AdminBack />
        <AdminTopNav waiting={waiting} />
        <div className="flex items-center gap-1">
          <Link to="/" className="flex min-h-11 items-center px-3 text-muted hover:text-ink max-lg:hidden">Lihat Website</Link>
          <button type="button" onClick={logout} className="min-h-11 px-3 text-muted hover:text-ink max-lg:hidden">Keluar</button>
          <ThemeToggle />
        </div>
      </header>
      {failed && <p role="alert" className="shell text-danger">Kamu belum keluar, karena servernya nggak menjawab. Cek internetmu, lalu coba lagi.</p>}
      <main className="shell pt-3 lg:pt-6"><Outlet /></main>
      <AdminBottomNav waiting={waiting} onLogout={logout} />
    </div>
  );
}
