import { ArchiveIcon, NotebookIcon, UserIcon } from '@phosphor-icons/react';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { site } from '~/lib/site';
import { ThemeToggle } from './theme-toggle';

const links = [
  { to: '/', label: 'Catatan', Icon: NotebookIcon },
  { to: '/arsip', label: 'Arsip', Icon: ArchiveIcon },
  { to: '/tentang', label: 'Tentang', Icon: UserIcon },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#isi" className="button button-primary fixed top-2 left-2 z-20 -translate-y-20 focus:translate-y-0">Langsung ke isi</a>
      <header className="shell flex h-16 items-center justify-between gap-4 sm:h-20">
        <Link to="/" className="flex min-h-11 items-center text-lg font-semibold hover:text-primary">{site.name}</Link>
        <div className="flex items-center gap-2">
          <nav aria-label="Utama" className="hidden sm:block">
            <ul className="flex">
              {links.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} activeOptions={{ includeSearch: false }} className="flex min-h-11 items-center px-3 text-muted underline-offset-8 hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline aria-[current=page]:decoration-primary aria-[current=page]:decoration-2">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main id="isi" tabIndex={-1} className="flex-1 pb-16 outline-none">{children}</main>
      <footer className="shell flex flex-wrap items-center gap-x-6 border-t border-line pt-6 pb-28 text-muted sm:pb-10">
        <p>{site.name}</p>
        <a href="/rss.xml" className="link flex min-h-11 items-center">Ikuti lewat RSS</a>
      </footer>
      <nav aria-label="Utama" className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] sm:hidden">
        <ul className="grid grid-cols-3">
          {links.map(({ to, label, Icon }) => (
            <li key={to}>
              <Link to={to} activeOptions={{ includeSearch: false }} className="flex h-16 flex-col items-center justify-center gap-1 text-sm text-muted active:bg-raised aria-[current=page]:font-medium aria-[current=page]:text-primary">
                {({ isActive }) => <><Icon aria-hidden size={24} weight={isActive ? 'fill' : 'regular'} />{label}</>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
