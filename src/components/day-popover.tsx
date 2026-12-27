import { Link } from '@tanstack/react-router';
import { type ReactNode, type ToggleEvent, useId, useRef } from 'react';
import { formatShortDay } from '~/lib/format';
import type { TrackedDay } from '~/lib/tracker';
import { CategoryTile } from './category';

const WIDTH = 288;
const EDGE = 8;

/**
 * Daftar catatan untuk hari yang isinya lebih dari satu. Memakai popover bawaan browser, jadi Escape dan ketukan di luar menutupnya.
 * Terbuka saat disorot mouse, ditekan, atau lewat keyboard.
 */
export function DayPopover({ cell, label, className, children }: { cell: TrackedDay; label: string; className: string; children: ReactNode }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(undefined);
  const hide = () => panel.current?.hidePopover();

  function place(event: ToggleEvent<HTMLDivElement>) {
    if (event.newState !== 'open') return;
    const day = button.current!.getBoundingClientRect();
    const { style } = event.currentTarget;
    const width = document.documentElement.clientWidth;
    const below = day.top < window.innerHeight / 2;
    style.width = `${WIDTH}px`;
    style.left = `${Math.max(EDGE, Math.min(day.left + day.width / 2 - WIDTH / 2, width - WIDTH - EDGE))}px`;
    style.top = below ? `${day.bottom + EDGE}px` : 'auto';
    style.bottom = below ? 'auto' : `${window.innerHeight - day.top + EDGE}px`;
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
        <ul>
          {cell.entries.map((entry) => (
            <li key={entry.id}>
              <Link to="/catatan/$slug" params={{ slug: entry.slug }} className="flex min-h-11 items-start gap-3 rounded-control p-2 hover:bg-moss">
                <CategoryTile category={entry.category} className="size-9 rounded-control" size={20} />
                <span className="min-w-0">
                  <span className="block font-bold wrap-anywhere">{entry.title}</span>
                  <span className="line-clamp-2 text-sm text-muted">{entry.excerpt || entry.category.name}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
