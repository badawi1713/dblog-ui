import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { Link } from '@tanstack/react-router';
import type { CalendarEvent } from '~/lib/api';
import { formatDay, formatMonth, formatShortDay, formatWeekday } from '~/lib/format';
import { countdown, eventKinds, eventsOn, shiftMonth } from '~/lib/mading';
import { monthWeeks } from '~/lib/tracker';

const weekdays = [['Sen', 'Senin'], ['Sel', 'Selasa'], ['Rab', 'Rabu'], ['Kam', 'Kamis'], ['Jum', 'Jumat'], ['Sab', 'Sabtu'], ['Min', 'Minggu']] as const;
const clockOf = (event: CalendarEvent) => (event.start_time ? `, ${event.start_time.replace(':', '.')} WIB` : '');
const spanOf = (event: CalendarEvent) => (event.starts_on === event.ends_on ? `${formatWeekday(event.starts_on)}, ${formatShortDay(event.starts_on)}` : `${formatShortDay(event.starts_on)} sampai ${formatShortDay(event.ends_on)}`);

/** Tanggal yang ditulis di ubin warna, supaya warnanya bisa dicocokkan dengan kalender. */
function DateTile({ event, className }: { event: CalendarEvent; className: string }) {
  const [first, last] = [event.starts_on, event.ends_on].map((date) => Number(date.slice(8)));
  const sameMonth = event.starts_on.slice(0, 7) === event.ends_on.slice(0, 7);
  return <span aria-hidden className={`grid shrink-0 place-items-center rounded-control font-display font-bold whitespace-nowrap text-tile-ink tabular-nums ${eventKinds[event.kind].className} ${className}`}>{first}{first !== last && sameMonth ? `-${last}` : ''}</span>;
}

export function UpcomingEvents({ events, today }: { events: CalendarEvent[]; today: string }) {
  const [next, ...later] = events;
  return (
    <section aria-labelledby="terdekat" className="rounded-panel bg-moss p-5 sm:p-6">
      <h2 id="terdekat" className="text-title">Acara Terdekat</h2>
      {!next && <p className="mt-3 text-muted">Belum ada acara mendatang.</p>}
      {next && (
        <div className="mt-4 flex items-center gap-4">
          <DateTile event={next} className="h-18 min-w-18 px-2 text-3xl" />
          <div className="min-w-0">
            <p className="font-display text-title leading-tight font-bold text-primary">{countdown(next, today)}</p>
            <p className="text-lg leading-snug font-bold wrap-anywhere">{next.title}</p>
            <p className="text-sm">{next.starts_on === next.ends_on ? `${formatWeekday(next.starts_on)}, ${formatDay(next.starts_on)}` : spanOf(next)}{clockOf(next)}</p>
          </div>
        </div>
      )}
      {later.length > 0 && (
        <ul className="mt-4 divide-y-2 divide-ink/15 border-t-2 border-ink/15">
          {later.map((event) => (
            <li key={event.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
              <span className="min-w-0 font-bold wrap-anywhere">{event.title}</span>
              <span className="text-sm">{formatShortDay(event.starts_on)}, {countdown(event, today).toLowerCase()}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

const step = 'grid size-11 place-items-center rounded-control hover:bg-moss';

export function EventCalendar({ month, events, today }: { month: string; events: CalendarEvent[]; today: string }) {
  const go = (bulan: string) => ({ to: '/mading', hash: 'kalender', resetScroll: false, hashScrollIntoView: false, search: (old: { halaman?: number }) => ({ ...old, bulan: bulan === today.slice(0, 7) ? undefined : bulan }) }) as const;
  return (
    <section id="kalender" aria-labelledby="judul-kalender" className="panel scroll-mt-4 p-4 sm:p-6">
      <div className="flex items-center gap-1">
        <h2 id="judul-kalender" className="mr-auto text-title"><span className="sr-only">Kalender </span>{formatMonth(month)}</h2>
        <Link {...go(shiftMonth(month, -1))} aria-label="Bulan sebelumnya" className={step}><CaretLeftIcon aria-hidden size={20} weight="bold" /></Link>
        <Link {...go(shiftMonth(month, 1))} aria-label="Bulan berikutnya" className={step}><CaretRightIcon aria-hidden size={20} weight="bold" /></Link>
      </div>
      <table className="mt-2 w-full table-fixed border-separate border-spacing-1">
        <thead><tr>{weekdays.map(([short, long]) => <th key={short} scope="col" abbr={long} className={`pb-1 text-sm font-bold ${short === 'Min' ? 'text-danger' : 'text-muted'}`}>{short}</th>)}</tr></thead>
        <tbody>
          {monthWeeks(month, []).map((week, index) => (
            <tr key={index}>
              {week.map((cell, column) => {
                if (!cell) return <td key={column} />;
                const own = eventsOn(events, cell.date);
                const [first] = own;
                const isToday = cell.date === today;
                return (
                  <td key={column} aria-current={isToday ? 'date' : undefined} title={own.map(({ title }) => title).join(', ') || undefined}
                    className={`relative h-11 rounded-control text-center font-display text-lg font-bold tabular-nums sm:h-12 ${first ? `${eventKinds[first.kind].className} text-tile-ink` : `bg-paper ${column === 6 ? 'text-danger' : ''}`} ${isToday ? 'outline-3 outline-primary' : ''}`}>
                    {cell.day}
                    {isToday && <span className="sr-only">, hari ini</span>}
                    {first && <span className="sr-only">, {own.map(({ title }) => title).join(', ')}</span>}
                    {own.length > 1 && <span aria-hidden className={`absolute right-1 bottom-1 size-2.5 rounded-pill border-2 border-tile-ink ${eventKinds[own[1]!.kind].className}`} />}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {events.length === 0 && <p className="mt-4 text-muted">Nggak ada libur atau acara di bulan ini.</p>}
      <ul className="mt-4 space-y-3">
        {events.map((event) => (
          <li key={event.id} className="flex gap-3">
            <DateTile event={event} className="h-11 min-w-11 px-1.5 text-lg" />
            <div className="min-w-0">
              <p className="leading-snug font-bold wrap-anywhere">{event.title}</p>
              <p className="text-sm text-muted">{eventKinds[event.kind].label}, {event.starts_on === event.ends_on ? formatWeekday(event.starts_on) : spanOf(event)}{clockOf(event)}</p>
              {event.note && <p className="mt-1 wrap-anywhere">{event.note}</p>}
            </div>
          </li>
        ))}
      </ul>
      {month !== today.slice(0, 7) && <Link {...go(today.slice(0, 7))} className="link mt-3 flex min-h-11 w-fit items-center">Kembali ke Bulan Ini</Link>}
    </section>
  );
}
