import { Link } from '@tanstack/react-router';
import type { EntrySummary } from '~/lib/api';
import { formatMonth, formatShortDay } from '~/lib/format';
import { monthWeeks, noteToOpen } from '~/lib/tracker';
import { categoryColor } from './category';

const weekdays = [['Sen', 'Senin'], ['Sel', 'Selasa'], ['Rab', 'Rabu'], ['Kam', 'Kamis'], ['Jum', 'Jumat'], ['Sab', 'Sabtu'], ['Min', 'Minggu']] as const;

/** Bulan tempat catatan ini berada, di kolom kiri layar lebar. Tanggal lain yang ada isinya membuka catatannya. */
export function NoteMonth({ entry, entries }: { entry: EntrySummary; entries: EntrySummary[] }) {
  const month = entry.entry_date.slice(0, 7);
  return (
    <aside aria-labelledby="bulan-catatan" className="max-w-sm max-lg:hidden lg:sticky lg:top-8">
      <h2 id="bulan-catatan" className="text-title"><Link to="/arsip" search={{ bulan: month }} className="underline-offset-4 hover:text-primary hover:underline">{formatMonth(month)}</Link></h2>
      <table aria-labelledby="bulan-catatan" className="mt-3 -ml-1 w-full table-fixed border-separate border-spacing-1">
        <thead><tr>{weekdays.map(([short, long]) => <th key={short} scope="col" abbr={long} className="pb-1 text-center text-sm font-bold text-muted">{short}</th>)}</tr></thead>
        <tbody>
          {monthWeeks(month, entries).map((week, index) => (
            <tr key={index}>
              {week.map((cell, column) => {
                if (!cell) return <td key={column} />;
                const box = 'grid h-11 place-items-center rounded-control font-display text-lg font-bold tabular-nums';
                if (cell.date === entry.entry_date) return <td key={column} aria-current="date" className="p-0"><span className={`${box} outline-3 outline-primary ${categoryColor(entry.category)} text-tile-ink`}>{cell.day}<span className="sr-only">, catatan ini</span></span></td>;
                const other = noteToOpen(cell.entries, entry.category.slug);
                return (
                  <td key={column} className="p-0">
                    {other
                      ? <Link to="/catatan/$slug" params={{ slug: other.slug }} title={other.title} aria-label={`${formatShortDay(cell.date)}, ${other.title}`} className={`${box} ${categoryColor(other.category)} text-tile-ink outline-ink hover:outline-2 active:translate-y-px`}>{cell.day}</Link>
                      : <span className={`${box} bg-raised text-muted`}>{cell.day}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </aside>
  );
}
