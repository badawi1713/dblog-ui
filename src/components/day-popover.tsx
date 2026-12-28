import { Link } from '@tanstack/react-router';
import { type ReactNode, type ToggleEvent, useId, useRef, useState } from 'react';
import type { DailyHours } from '~/lib/api';
import { formatShortDay } from '~/lib/format';
import type { TrackedDay } from '~/lib/tracker';
import { CategoryTile } from './category';
import { HoursChart } from './hours-chart';

const WIDTH = 336;
const EDGE = 8;
const CHART_HEIGHT = 480;

/**
 * Isi satu tanggal: catatannya dan grafik jamnya. Memakai popover bawaan browser, jadi Escape dan ketukan di luar menutupnya.
 * Terbuka saat disorot mouse, ditekan, atau lewat keyboard.
 */
export function DayPopover({ cell, hours, label, className, children }: { cell: TrackedDay; hours?: DailyHours | undefined; label: string; className: string; children: ReactNode }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(undefined);
  // Grafiknya baru dibuat saat dibuka, supaya kalender tidak memuat puluhan grafik sekaligus.
  const [opened, setOpened] = useState(false);
  const hide = () => panel.current?.hidePopover();

  function place(event: ToggleEvent<HTMLDivElement>) {
    if (event.newState !== 'open') return;
    setOpened(true);
    const day = button.current!.getBoundingClientRect();
    const { style } = event.currentTarget;
    const width = document.documentElement.clientWidth;
    const below = day.top < window.innerHeight / 2;
    const own = Math.min(WIDTH, width - EDGE * 2);
    style.width = `${own}px`;
    style.left = `${Math.max(EDGE, Math.min(day.left + day.width / 2 - own / 2, width - own - EDGE))}px`;
    const space = (below ? window.innerHeight - day.bottom : day.top) - EDGE * 2;
    // Di layar pendek, grafiknya tidak muat di atas atau bawah tanggalnya. Panelnya ditaruh di tepi bawah dan boleh menutupi kalender.
    const pinned = hours !== undefined && space < CHART_HEIGHT;
    style.top = below && !pinned ? `${day.bottom + EDGE}px` : 'auto';
    style.bottom = pinned ? `${EDGE}px` : below ? 'auto' : `${window.innerHeight - day.top + EDGE}px`;
    style.maxHeight = `${pinned ? window.innerHeight - EDGE * 2 : space}px`;
  }

  // Posisinya menempel di layar, jadi ditutup saat halaman digulir supaya tidak terpisah dari tanggalnya.
  function followScroll(event: ToggleEvent<HTMLDivElement>) {
    if (event.newState === 'open') window.addEventListener('scroll', hide, { once: true, passive: true });
    else window.removeEventListener('scroll', hide);
  }

  return (
    <div className="h-full"
      onPointerEnter={(event) => {
        window.clearTimeout(timer.current);
        if (event.pointerType === 'mouse') timer.current = window.setTimeout(() => panel.current?.showPopover(), 120);
      }}
      onPointerLeave={(event) => {
        window.clearTimeout(timer.current);
        // Jeda ini memberi waktu untuk memindahkan mouse dari tanggal ke daftarnya.
        if (event.pointerType === 'mouse') timer.current = window.setTimeout(hide, 200);
      }}>
      <button ref={button} type="button" popoverTarget={id} popoverTargetAction="show" aria-label={label} className={`${className} w-full text-left`}>{children}</button>
      <div ref={panel} id={id} popover="auto" role="group" aria-label={label} onBeforeToggle={place} onToggle={followScroll} className="day-popover">
        <p className="px-2 pb-2 font-display text-lg leading-tight font-bold">{formatShortDay(cell.date)}</p>
        {cell.entries.length > 0 && <ul>
          {cell.entries.map((entry) => (
            <li key={entry.id}>
              <Link to="/catatan/$slug" params={{ slug: entry.slug }} className="flex min-h-11 items-start gap-3 rounded-control p-2 hover:bg-moss">
                <CategoryTile category={entry.category} className="size-9 rounded-control" size={20} />
                <span className="min-w-0">
                  <span className="block font-bold wrap-anywhere">{entry.title}</span>
                  <span className="line-clamp-2 text-sm text-muted">{entry.excerpt || entry.preview || entry.category.name}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>}
        {hours && opened && <div className="mt-2 border-t-2 border-line px-2 pt-3 first-of-type:mt-0"><HoursChart day={hours} compact summary={!cell.entries.some(({ slug }) => slug === `ngoding-${cell.date}`)} /></div>}
      </div>
    </div>
  );
}
