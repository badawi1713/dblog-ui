import { Link } from '@tanstack/react-router';
import { CaretLeftIcon, CaretRightIcon, ChartBarIcon } from '@phosphor-icons/react';
import type { DailyHours, EntrySummary } from '~/lib/api';
import { CategoryIcon, categoryColor } from './category';
import { DayPopover } from './day-popover';
import { formatMonth, formatNumber, formatShortDay } from '~/lib/format';
import { hasHours, hoursSummary } from '~/lib/hours';
import { shiftMonth } from '~/lib/mading';
import { countDays, monthWeeks, type TrackedDay } from '~/lib/tracker';
import { order } from '~/lib/motion';
import type { ReactNode } from 'react';

const weekdays = [['Sen', 'Senin'], ['Sel', 'Selasa'], ['Rab', 'Rabu'], ['Kam', 'Kamis'], ['Jum', 'Jumat'], ['Sab', 'Sabtu'], ['Min', 'Minggu']] as const;

/** Kalender satu bulan, dari bulan catatan tertua sampai bulan ini. Hari yang punya catatan memakai warna dan ikon kategorinya, dan membuka catatan itu. Kalau isinya lebih dari satu atau ada grafik jamnya, semuanya muncul dulu di daftar kecil. */
export function MonthTracker({ month, home, oldest, entries, hours, today }: { month: string; home: string; oldest: string; entries: EntrySummary[]; hours: DailyHours[]; today: string }) {
  const byDate = new Map(hours.filter(hasHours).map((day) => [day.date, day]));
  return (
    <>
    <div className="mb-3 flex items-center gap-1">
      <div className="mr-auto flex min-w-0 flex-wrap items-baseline gap-x-4">
        <h2 id="bulan-log" className="text-title">{formatMonth(month)}</h2>
        <p className="text-muted">{countDays(entries)} hari tercatat</p>
      </div>
      <Step to={shiftMonth(month, -1)} home={home} label="Bulan sebelumnya" ended={month <= oldest}><CaretLeftIcon aria-hidden size={20} weight="bold" /></Step>
      <Step to={shiftMonth(month, 1)} home={home} label="Bulan berikutnya" ended={month >= today.slice(0, 7)}><CaretRightIcon aria-hidden size={20} weight="bold" /></Step>
    </div>
    <table aria-labelledby="bulan-log" className="w-full table-fixed border-separate border-spacing-1 sm:border-spacing-1.5">
      <thead>
        <tr>{weekdays.map(([short, long]) => <th key={short} scope="col" abbr={long} className="pb-1 text-left text-sm font-bold text-muted">{short}</th>)}</tr>
      </thead>
      <tbody>
        {monthWeeks(month, entries).map((week, index) => (
          <tr key={index}>
            {week.map((cell, column) => <td key={column} aria-current={cell?.date === today ? 'date' : undefined} className="h-12 animate-pop-in p-0 sm:h-16" style={order(index + column)}>{cell && <Day cell={cell} hours={byDate.get(cell.date)} isToday={cell.date === today} />}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
    </>
  );
}

/** Di ujung, panahnya tetap ada tapi tidak bisa ditekan, supaya panah satunya tidak bergeser. */
function Step({ to, home, label, ended, children }: { to: string; home: string; label: string; ended: boolean; children: ReactNode }) {
  const box = 'grid size-11 shrink-0 place-items-center rounded-control';
  if (ended) return <span aria-hidden className={`${box} text-line`}>{children}</span>;
  return <Link to="/" search={{ bulan: to === home ? undefined : to }} resetScroll={false} aria-label={label} className={`${box} hover:bg-moss`}>{children}</Link>;
}

function Day({ cell, hours, isToday }: { cell: TrackedDay; hours: DailyHours | undefined; isToday: boolean }) {
  const [latest] = cell.entries;
  const day = `${isToday ? 'outline-3 outline-primary' : ''} relative isolate flex h-full flex-col justify-between overflow-hidden rounded-control px-1.5 py-1 sm:px-2 sm:py-1.5`;
  const figure = <span className={`w-fit font-display text-lg leading-none font-bold sm:text-xl ${isToday ? '-ml-1 rounded-pill bg-primary px-1 pt-1 sm:-ml-0.5 sm:px-1.5 pb-0.5 text-on-primary' : ''}`}>{cell.day}{isToday && <span className="sr-only">, hari ini</span>}</span>;
  const date = `${formatShortDay(cell.date)}${isToday ? ' (hari ini)' : ''}`;
  const lift = `${isToday ? '' : 'outline-ink hover:outline-2'} transition-[translate] duration-150 ease-out hover:-translate-y-0.5 active:translate-y-px`;
  if (!latest) {
    if (!hours) return <span className={`${day} bg-paper text-muted`}>{figure}</span>;
    return <DayPopover cell={cell} hours={hours} label={`${date}, ${hoursSummary(hours)}`} className={`${day} bg-paper text-muted ${lift}`}>{figure}<ChartBarIcon aria-hidden size={18} className="self-end" /></DayPopover>;
  }
  const kinds = [...new Map(cell.entries.map(({ category }) => [category.slug, category])).values()].toSorted((a, b) => a.slug.localeCompare(b.slug));
  const [first, second] = kinds;
  const names = kinds.map(({ name }) => name).join(', ');
  const look = `${day} ${categoryColor(first!)} text-tile-ink ${lift}`;
  const content = (
    <>
      {/* Dua kategori berbagi ubin secara diagonal. Kategori ketiga dan seterusnya ditulis sebagai angka. */}
      {second && <span aria-hidden className={`absolute inset-0 -z-10 [clip-path:polygon(100%_0,100%_100%,0_100%)] ${categoryColor(second)}`} />}
      {figure}
      <span className={`flex items-center self-end sm:mx-0 sm:gap-1 ${second ? '-mx-1 max-sm:[&>svg]:size-3' : ''}`}>
        {kinds.slice(0, kinds.length > 2 ? 1 : 2).map((kind) => <CategoryIcon key={kind.slug} category={kind} size={second ? 15 : 18} />)}
        {kinds.length > 2 && <span aria-hidden className="text-xs leading-none font-bold">+{kinds.length - 1}</span>}
      </span>
    </>
  );
  if (hours || cell.entries.length > 1) return <DayPopover cell={cell} hours={hours} label={`${date}, ${cell.entries.length} catatan, ${names}`} className={look}>{content}</DayPopover>;
  return <Link to="/catatan/$slug" params={{ slug: latest.slug }} aria-label={`${date}, ${formatNumber(latest.number)}, ${names}`} className={look}>{content}</Link>;
}
