import { createFileRoute, Link, Outlet, redirect, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { ThemeToggle } from '~/components/theme-toggle';
import { ApiError, apiFetch } from '~/lib/api';
import { site } from '~/lib/site';

export const Route = createFileRoute('/admin')({
  // Halaman admin hanya dirender di browser, jadi isinya tidak pernah ikut di HTML dari server.
  ssr: false,
  beforeLoad: async () => {
    try {
      await apiFetch('/auth/me');
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) throw redirect({ to: '/admin/masuk' });
      throw error;
    }
  },
  head: () => ({ meta: [{ title: `Admin | ${site.name}` }, { name: 'robots', content: 'noindex, nofollow' }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const router = useRouter();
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
        <Link to="/admin" className="flex min-h-11 items-center text-lg font-semibold hover:text-primary">Admin</Link>
        <div className="flex items-center gap-1">
          <Link to="/" className="flex min-h-11 items-center px-3 text-muted hover:text-ink">Lihat website</Link>
          <button type="button" onClick={logout} className="min-h-11 px-3 text-muted hover:text-ink">Keluar</button>
          <ThemeToggle />
        </div>
      </header>
      {failed && <p role="alert" className="shell text-danger">Gagal keluar. Periksa koneksi, lalu coba lagi.</p>}
      <main className="shell pt-6"><Outlet /></main>
    </div>
  );
}
