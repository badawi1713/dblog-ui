import { FootprintsIcon } from '@phosphor-icons/react';
import type { VisitorStats } from '~/lib/api';
import { formatDay, formatShortDay, formatWeekday } from '~/lib/format';

/** Kertas pastel yang ditempel selotip. Warnanya sama di kedua tema, jadi tulisannya selalu tinta gelap. */
export function VisitorWidget({ stats }: { stats: VisitorStats }) {
  const top = Math.max(1, ...stats.days.map(({ count }) => count));
  return (
    <section aria-labelledby="pengunjung" className="relative mt-10 -rotate-[0.4deg] rounded-md bg-note-lilac px-5 pt-8 pb-5 text-tile-ink [corner-shape:round_round_bevel_round]">
      <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 -rotate-2 rounded-xs bg-tile-yellow" />
      <h2 id="pengunjung" className="flex items-center gap-2 text-title"><FootprintsIcon aria-hidden size={26} weight="fill" className="shrink-0" />Pengunjung</h2>
      <div className="grid items-end gap-x-10 gap-y-5 sm:grid-cols-2">
        <dl className="mt-2 flex flex-wrap items-end gap-x-8 gap-y-2">
          <div className="flex flex-col-reverse"><dt className="font-bold">hari ini</dt><dd className="font-display text-section leading-none font-bold tabular-nums">{stats.today.toLocaleString('id-ID')}</dd></div>
          <div className="flex flex-col-reverse"><dt>sejak {formatDay(stats.since)}</dt><dd className="font-display text-title leading-tight font-bold tabular-nums">{stats.total.toLocaleString('id-ID')}</dd></div>
        </dl>
        {/* Satu hari belum bisa dibandingkan dengan apa pun. */}
        {stats.days.length > 1 && (
          <ol aria-label="Pengunjung per hari" className="grid grid-cols-7 gap-1.5 text-center text-sm">
            {stats.days.map(({ date, count }, index) => {
              const isToday = index === stats.days.length - 1;
              return (
                <li key={date} className={isToday ? 'font-bold' : ''}>
                  <span className="sr-only">{formatWeekday(date)}, {formatShortDay(date)}: {count.toLocaleString('id-ID')}</span>
                  <span aria-hidden className="flex h-20 flex-col justify-end tabular-nums">{count.toLocaleString('id-ID')}<span style={{ height: `${(count / top) * 70}%` }} className={`mt-0.5 min-h-0.5 rounded-t-sm ${isToday ? 'bg-tile-ink' : 'bg-tile-ink/55'}`} /></span>
                  <span aria-hidden className="mt-1 block">{formatWeekday(date).slice(0, 3)}</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
      <p className="mt-3 text-sm">Angkanya perkiraan. HP dan laptop dihitung terpisah.</p>
    </section>
  );
}
