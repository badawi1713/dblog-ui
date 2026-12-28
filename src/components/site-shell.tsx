import {
  EnvelopeSimpleIcon, GithubLogoIcon, HouseIcon, InstagramLogoIcon, LinkedinLogoIcon, LinkSimpleIcon, NotebookIcon, PushPinIcon,
  PersonSimpleRunIcon, RssIcon, UserIcon,
} from '@phosphor-icons/react';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import type { ProfileLink } from '~/lib/api';
import { currentVersion } from '~/lib/changelog';
import { todayInJakarta } from '~/lib/format';
import { site } from '~/lib/site';
import { BackToTop } from './back-to-top';
import { playButton } from '~/lib/sound';
import { MotionToggle } from './motion-toggle';
import { HeaderClouds, Scenery, Stars } from './scenery';
import { SoundToggle } from './sound-toggle';
import { ThemeToggle } from './theme-toggle';

const links = [
  { to: '/', label: 'Beranda', Icon: HouseIcon },
  { to: '/arsip', label: 'Log', Icon: NotebookIcon },
  { to: '/mading', label: 'Mading', Icon: PushPinIcon },
  { to: '/profil', label: 'Profil', Icon: UserIcon },
] as const;

// Phosphor tidak punya logo Strava, jadi dipakai ikon lari. Alamat lain memakai ikon tautan biasa.
const linkIcons = [
  [/^mailto:/, EnvelopeSimpleIcon], [/github\.com/, GithubLogoIcon], [/linkedin\.com/, LinkedinLogoIcon],
  [/instagram\.com/, InstagramLogoIcon], [/strava\.com/, PersonSimpleRunIcon], [/^\/rss\.xml$/, RssIcon],
] as const;

/** Tautannya sama dengan yang diisi pemilik di Admin > Profil, jadi cukup diubah di satu tempat. */
function FooterLinks({ links: profileLinks }: { links: ProfileLink[] }) {
  return (
    <ul aria-label="Tautan" className="grid grid-cols-2 gap-x-10 sm:grid-cols-3">
      {[...profileLinks, { label: 'RSS', url: '/rss.xml' }].map(({ label, url }) => {
        const Icon = linkIcons.find(([pattern]) => pattern.test(url))?.[1] ?? LinkSimpleIcon;
        return (
          <li key={url}>
            <a href={url} rel={url.startsWith('/') ? undefined : 'me noopener'} className="flex min-h-11 w-fit items-center gap-2.5 font-bold underline-offset-4 hover:underline focus-visible:outline-on-band">
              <Icon aria-hidden size={22} weight="fill" className="shrink-0" /><span className="wrap-anywhere">{label}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function SiteShell({ children, profileLinks }: { children: ReactNode; profileLinks: ProfileLink[] }) {
  return (
    <div className="flex min-h-dvh flex-col" onClickCapture={playButton}>
      <a href="#isi" className="button button-primary fixed top-2 left-2 z-20 -translate-y-20 focus:translate-y-0">Langsung ke isi</a>
      <header id="atas" tabIndex={-1} className="relative bg-sky outline-none"><Stars className="inset-x-0 inset-y-2" /><HeaderClouds /><div className="shell relative flex h-16 items-center justify-between gap-4 sm:h-24">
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
          <div className="flex"><SoundToggle /><MotionToggle /><ThemeToggle /></div>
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
              {/* Lisensi CC BY 4.0 mewajibkan sumber data cuaca disebut. */}
              <p className="mt-3 text-sm">Data cuaca: <a href="https://open-meteo.com/" rel="noopener" className="underline underline-offset-4 hover:decoration-2 focus-visible:outline-on-band">Open-Meteo</a></p>
              <p className="mt-1 text-sm">&copy; {todayInJakarta().slice(0, 4)} {site.name}</p>
              <Link to="/versi" className="flex min-h-11 w-fit items-center text-sm underline underline-offset-4 hover:decoration-2 focus-visible:outline-on-band">Riwayat Versi ({currentVersion})</Link>
            </div>
            <FooterLinks links={profileLinks} />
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
