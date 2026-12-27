import { FolderOpenIcon, HouseIcon, NotebookIcon, UserIcon } from '@phosphor-icons/react';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { site } from '~/lib/site';
import { BackToTop } from './back-to-top';
import { MotionToggle } from './motion-toggle';
import { Scenery } from './scenery';
import { ThemeToggle } from './theme-toggle';

const links = [
  { to: '/', label: 'Beranda', Icon: HouseIcon },
  { to: '/proyek', label: 'Proyek', Icon: FolderOpenIcon },
  { to: '/arsip', label: 'Jurnal', Icon: NotebookIcon },
  { to: '/tentang', label: 'Tentang', Icon: UserIcon },
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#isi" className="button button-primary fixed top-2 left-2 z-20 -translate-y-20 focus:translate-y-0">Langsung ke isi</a>
      <header id="atas" tabIndex={-1} className="bg-sky outline-none"><div className="shell flex h-16 items-center justify-between gap-4 sm:h-24">
        <Link to="/" className="flex min-h-11 items-center gap-2.5 font-display text-2xl font-bold hover:text-primary"><img src={site.icon} alt="" width={36} height={36} />{site.name}</Link>
        <div className="flex items-center gap-4">
          <nav aria-label="Utama" className="hidden sm:block">
            <ul className="flex">
              {links.map(({ to, label }) => (
                <li key={to}>
                  <Link to={to} activeOptions={{ includeSearch: false }} className="flex min-h-11 items-center rounded-pill px-4 text-lg font-bold hover:bg-raised aria-[current=page]:bg-raised aria-[current=page]:text-primary">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex"><MotionToggle /><ThemeToggle /></div>
        </div>
      </div></header>
      <main id="isi" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      <footer className="mt-(--section-gap)">
        <Scenery className="h-36 sm:h-[max(13rem,11.5vw)]" />
        <div className="bg-band text-on-band">
          <div className="shell flex flex-wrap items-end justify-between gap-x-12 gap-y-6 pt-12 pb-40 sm:pb-28">
            <div>
              <p className="font-display text-section leading-none font-bold">{site.name}</p>
              <p className="mt-3 max-w-[45ch]">{site.description}</p>
            </div>
            <a href="/rss.xml" className="flex min-h-11 items-center font-bold underline underline-offset-4 focus-visible:outline-on-band">Ikuti lewat RSS</a>
          </div>
        </div>
      </footer>
      <BackToTop targetId="atas" />
      <nav aria-label="Utama" className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-line bg-paper pb-[env(safe-area-inset-bottom)] sm:hidden">
        <ul className="grid grid-cols-4">
          {links.map(({ to, label, Icon }) => (
            <li key={to}>
              <Link to={to} activeOptions={{ includeSearch: false }} className="flex h-16 flex-col items-center justify-center gap-1 text-sm text-muted active:bg-raised aria-[current=page]:font-bold aria-[current=page]:text-primary">
                {({ isActive }) => <><Icon aria-hidden size={24} weight={isActive ? 'fill' : 'regular'} />{label}</>}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
