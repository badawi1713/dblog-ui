import { Link } from '@tanstack/react-router';
import { type ReactNode, useState } from 'react';
import type { DailyHours } from '~/lib/api';
import { formatShortDay } from '~/lib/format';
import type { TrackedDay } from '~/lib/tracker';
import { CategoryTile } from './category';
import { HoursChart } from './hours-chart';
import { HoverPopover } from './hover-popover';

const CHART_HEIGHT = 480;

/** Isi satu tanggal: catatannya dan grafik jamnya. */
export function DayPopover({ cell, hours, label, className, children }: { cell: TrackedDay; hours?: DailyHours | undefined; label: string; className: string; children: ReactNode }) {
  // Grafiknya baru dibuat saat dibuka, supaya kalender tidak memuat puluhan grafik sekaligus.
  const [opened, setOpened] = useState(false);
  return (
    <HoverPopover label={label} trigger={children} width={336} tall={hours && CHART_HEIGHT} wrapper="h-full" className={`${className} w-full text-left`} onOpen={() => setOpened(true)}>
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
    </HoverPopover>
  );
}
