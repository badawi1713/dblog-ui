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

const menu = [
  { to: '/admin', label: 'Catatan', exact: true },
  { to: '/admin/kategori', label: 'Kategori', exact: false },
  { to: '/admin/proyek', label: 'Proyek', exact: false },
  { to: '/admin/pengalaman', label: 'Pengalaman', exact: false },
  { to: '/admin/profil', label: 'Profil', exact: false },
] as const;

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
        <nav aria-label="Admin" className="order-last -mx-2.5 w-full lg:order-none lg:mx-0 lg:w-auto">
          <ul className="flex flex-wrap">
            {menu.map(({ to, label, exact }) => (
              <li key={to}><Link to={to} activeOptions={{ exact, includeSearch: false }} className="flex min-h-11 items-center px-2.5 font-bold sm:px-3 sm:text-lg hover:text-primary aria-[current=page]:text-primary aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8">{label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="flex ml-auto items-center gap-1 lg:ml-0">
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
