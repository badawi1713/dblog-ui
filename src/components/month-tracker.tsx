import { Link } from '@tanstack/react-router';
import type { EntrySummary } from '~/lib/api';
import { CategoryIcon, categoryColor } from './category';
import { formatMonth, formatNumber, formatShortDay } from '~/lib/format';
import { countDays, monthWeeks, type TrackedDay } from '~/lib/tracker';

const weekdays = [['Sen', 'Senin'], ['Sel', 'Selasa'], ['Rab', 'Rabu'], ['Kam', 'Kamis'], ['Jum', 'Jumat'], ['Sab', 'Sabtu'], ['Min', 'Minggu']] as const;

/** Kalender satu bulan. Hari yang punya catatan memakai warna dan ikon kategorinya, dan membuka catatan itu. */
export function MonthTracker({ month, entries }: { month: string; entries: EntrySummary[] }) {
  return (
    <table className="w-full table-fixed border-separate border-spacing-1 sm:border-spacing-1.5">
      <caption className="mb-4 text-left">
        <span className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
          <span className="font-display text-title font-bold">{formatMonth(month)}</span>
          <span className="text-muted">{countDays(entries)} hari tercatat</span>
        </span>
      </caption>
      <thead>
        <tr>{weekdays.map(([short, long]) => <th key={short} scope="col" abbr={long} className="pb-1 text-left text-sm font-bold text-muted">{short}</th>)}</tr>
      </thead>
      <tbody>
        {monthWeeks(month, entries).map((week, index) => (
          <tr key={index}>
            {week.map((cell, column) => <td key={column} className="h-12 p-0 sm:h-16">{cell && <Day cell={cell} />}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Day({ cell }: { cell: TrackedDay }) {
  const [latest] = cell.entries;
  const day = 'flex h-full flex-col justify-between rounded-control px-1.5 py-1 sm:px-2 sm:py-1.5';
  const figure = <span className="font-display text-lg leading-none font-bold sm:text-xl">{cell.day}</span>;
  if (!latest) return <span className={`${day} bg-paper text-muted`}>{figure}</span>;
  const kinds = [...new Set(cell.entries.map((entry) => entry.category.name))].join(', ');
  return (
    <Link to="/catatan/$slug" params={{ slug: latest.slug }} aria-label={`${formatShortDay(cell.date)}, ${formatNumber(latest.number)}, ${kinds}`}
      className={`${day} ${categoryColor(latest.category)} text-tile-ink outline-ink transition-[translate] duration-150 ease-out hover:-translate-y-0.5 hover:outline-2 active:translate-y-px`}>
      {figure}
      <span className="self-end"><CategoryIcon category={latest.category} size={18} /></span>
    </Link>
  );
}
