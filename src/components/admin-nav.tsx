import {
  BookOpenIcon, BrowserIcon, BriefcaseIcon, CaretDownIcon, CaretLeftIcon, ClockCounterClockwiseIcon, DotsThreeCircleIcon, GraduationCapIcon, KanbanIcon, NotebookIcon, PushPinIcon, SignOutIcon, TagIcon, UserIcon,
} from '@phosphor-icons/react';
import { Link, useLocation } from '@tanstack/react-router';
import { Fragment, useState } from 'react';
import { backTarget } from '~/lib/admin-back';
import { Dialog } from './form';
import { HoverPopover } from './hover-popover';
import { PokeballIcon } from './pokeball-icon';

/** `daily` tampil langsung di menu bawah HP, sisanya di balik tombol Lainnya. */
const menu = [
  { to: '/admin', label: 'Catatan', Icon: NotebookIcon, exact: true, daily: true },
  { to: '/admin/proyek', label: 'Proyek', Icon: KanbanIcon, exact: false, daily: false },
  { to: '/admin/pengalaman', label: 'Pengalaman', Icon: BriefcaseIcon, exact: false, daily: false },
  { to: '/admin/tim', label: 'Tim', Icon: PokeballIcon, exact: false, daily: false },
  { to: '/admin/mading', label: 'Mading', Icon: PushPinIcon, exact: false, daily: true },
  { to: '/admin/profil', label: 'Profil', Icon: UserIcon, exact: false, daily: false },
  { to: '/admin/aktivitas', label: 'Aktivitas', Icon: ClockCounterClockwiseIcon, exact: false, daily: true },
] as const;
/** Data yang dipilih di form catatan. */
const master = [
  { to: '/admin/kategori', label: 'Kategori', Icon: TagIcon },
  { to: '/admin/buku', label: 'Buku', Icon: BookOpenIcon },
  { to: '/admin/kuliah', label: 'Mata kuliah', Icon: GraduationCapIcon },
] as const;
const inMaster = (pathname: string) => master.some(({ to }) => pathname.startsWith(to));
const more = menu.filter(({ daily }) => !daily);

const Waiting = ({ count, className }: { count: number; className: string }) => (count > 0 ? <span className={`rounded-pill bg-primary text-on-primary ${className}`}>{count}<span className="sr-only"> menunggu review</span></span> : null);

const top = 'flex min-h-11 items-center px-2 font-bold whitespace-nowrap hover:text-primary xl:px-3 xl:text-lg';
const topActive = 'text-primary underline decoration-2 underline-offset-8';

function MasterMenu() {
  const inside = useLocation({ select: ({ pathname }) => inMaster(pathname) });
  return (
    <HoverPopover label="Master" width={200} className={`${top} gap-1 ${inside ? topActive : ''}`} trigger={<>Master<CaretDownIcon aria-hidden size={14} weight="bold" /></>}>
      <ul>
        {master.map(({ to, label, Icon }) => (
          <li key={to}><Link to={to} onClick={(e) => e.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover()} className="flex min-h-11 items-center gap-3 rounded-control px-3 font-bold hover:bg-moss aria-[current=page]:text-primary"><Icon aria-hidden size={22} />{label}</Link></li>
        ))}
      </ul>
    </HoverPopover>
  );
}

export function AdminTopNav({ waiting }: { waiting: number }) {
  return (
    <nav aria-label="Admin" className="max-lg:hidden">
      <ul className="flex">
        {menu.map(({ to, label, exact }) => (
          <Fragment key={to}>
            <li><Link to={to} activeOptions={{ exact, includeSearch: false }} className={top} activeProps={{ className: topActive }}><span>{label}{to === '/admin/mading' && <Waiting count={waiting} className="ml-1.5 inline-block px-2 text-sm leading-6" />}</span></Link></li>
            {to === '/admin' && <li><MasterMenu /></li>}
          </Fragment>
        ))}
      </ul>
    </nav>
  );
}

/** Kiri atas di HP: jalan kembali di halaman edit, nama halaman admin di tempat lain. */
export function AdminBack() {
  const back = backTarget(useLocation({ select: ({ pathname }) => pathname }));
  if (!back) return <p className="font-display text-xl font-bold lg:hidden">Admin db-log</p>;
  return <Link to={back.to} className="-ml-2 flex min-h-11 items-center gap-1 rounded-control pr-3 pl-1 font-bold active:bg-raised lg:hidden"><CaretLeftIcon aria-hidden size={20} weight="bold" />{back.label}</Link>;
}

const cell = 'relative flex h-16 w-full flex-col items-center justify-center gap-1 text-sm text-muted active:bg-raised aria-[current=page]:font-bold aria-[current=page]:text-primary';
const row = 'flex min-h-13 w-full items-center gap-3 rounded-control px-3 text-left text-lg font-bold hover:bg-moss active:bg-moss aria-[current=page]:text-primary';

/** Disembunyikan di halaman edit, karena tempatnya dipakai tombol Simpan. */
export function AdminBottomNav({ waiting, onLogout }: { waiting: number; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const pathname = useLocation({ select: (location) => location.pathname });
  if (backTarget(pathname)) return null;
  const inside = inMaster(pathname) || more.some(({ to }) => pathname.startsWith(to));
  const close = () => setOpen(false);
  return (
    <>
      <nav aria-label="Admin" className="fixed inset-x-0 bottom-0 z-10 border-t-2 border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto grid max-w-2xl grid-cols-4">
          {menu.filter(({ daily }) => daily).map(({ to, label, Icon, exact }) => (
            <li key={to}>
              <Link to={to} activeOptions={{ exact, includeSearch: false }} className={cell}>
                {({ isActive }) => <><Icon aria-hidden size={24} weight={isActive ? 'fill' : 'regular'} />{label}{to === '/admin/mading' && <Waiting count={waiting} className="absolute top-1.5 left-1/2 ml-1.5 min-w-5 px-1.5 text-center text-xs leading-5 font-bold" />}</>}
              </Link>
            </li>
          ))}
          <li><button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={`${cell} ${inside ? 'font-bold text-primary' : ''}`}><DotsThreeCircleIcon aria-hidden size={24} weight={inside ? 'fill' : 'regular'} />Lainnya</button></li>
        </ul>
      </nav>
      <Dialog open={open} onClose={close} title="Menu Lainnya" low>
        <ul className="-mx-3 mt-3">
          <li className="mb-2 border-b-2 border-line pb-2">
            <p id="menu-master" className="px-3 pt-1 text-sm text-muted">Master</p>
            <ul aria-labelledby="menu-master">{master.map(({ to, label, Icon }) => <li key={to}><Link to={to} onClick={close} className={row}><Icon aria-hidden size={24} />{label}</Link></li>)}</ul>
          </li>
          {more.map(({ to, label, Icon }) => <li key={to}><Link to={to} onClick={close} className={row}><Icon aria-hidden size={24} />{label}</Link></li>)}
          <li className="mt-2 border-t-2 border-line pt-2"><Link to="/" onClick={close} className={row}><BrowserIcon aria-hidden size={24} />Lihat Website</Link></li>
          <li><button type="button" onClick={() => { close(); onLogout(); }} className={row}><SignOutIcon aria-hidden size={24} />Keluar</button></li>
        </ul>
        <button type="button" onClick={close} className="button button-quiet mt-3 w-full">Tutup</button>
      </Dialog>
    </>
  );
}
