import { CakeIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { Link } from '@tanstack/react-router';
import type { CalendarEvent } from '~/lib/api';
import { formatDay, formatMonth, formatShortDay, formatWeekday } from '~/lib/format';
import { countdown, eventKinds, eventsOn, shiftMonth, tileDays } from '~/lib/mading';
import { monthWeeks } from '~/lib/tracker';

const weekdays = [['Sen', 'Senin'], ['Sel', 'Selasa'], ['Rab', 'Rabu'], ['Kam', 'Kamis'], ['Jum', 'Jumat'], ['Sab', 'Sabtu'], ['Min', 'Minggu']] as const;
const clockOf = (event: CalendarEvent) => (event.start_time ? `, ${event.start_time.replace(':', '.')} WIB` : '');
const spanOf = (event: CalendarEvent) => (event.starts_on === event.ends_on ? `${formatWeekday(event.starts_on)}, ${formatShortDay(event.starts_on)}` : `${formatShortDay(event.starts_on)} sampai ${formatShortDay(event.ends_on)}`);

const isBirthday = ({ kind }: CalendarEvent) => kind === 'ulang-tahun';

/** Kue ulang tahun cuma hiasan, karena judulnya sudah menyebut ulang tahun. */
const Title = ({ event }: { event: CalendarEvent }) => <>{isBirthday(event) && <CakeIcon aria-hidden size={22} weight="fill" className="mr-1.5 -mt-1 inline-block shrink-0 text-primary" />}{event.title}</>;

/** Tanggal di ubin warna, supaya warnanya bisa dicocokkan dengan kalender. Ubinnya selalu persegi, jadi yang mengecil hurufnya. */
function DateTile({ event, large = false }: { event: CalendarEvent; large?: boolean }) {
  const label = tileDays(event);
  const text = label.length < 3 ? (large ? 'text-3xl' : 'text-lg') : large ? 'text-xl' : label.length > 5 ? 'text-xs' : 'text-[0.8125rem]';
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-control text-center font-display leading-none font-bold text-tile-ink tabular-nums ${large ? 'size-18' : 'size-11'} ${text} ${eventKinds[event.kind].className}`}>
      {/* Tiga tanggal turun ke baris kedua setelah garis miring. */}
      <span className="whitespace-nowrap">{label.length > 5 ? <>{label.slice(0, label.lastIndexOf('/') + 1)}<br />{label.slice(label.lastIndexOf('/') + 1)}</> : label}</span>
    </span>
  );
}

export function UpcomingEvents({ events, today }: { events: CalendarEvent[]; today: string }) {
  const [next, ...later] = events;
  return (
    <section aria-labelledby="terdekat" className="rounded-panel bg-moss p-5 sm:p-6">
      <h2 id="terdekat" className="text-title">Acara Terdekat</h2>
      {!next && <p className="mt-3 text-muted">Belum ada acara mendatang.</p>}
      {next && (
        <div className="mt-4 flex items-center gap-4">
          <DateTile event={next} large />
          <div className="min-w-0">
            <p className="font-display text-title leading-tight font-bold text-primary">{countdown(next, today)}</p>
            <p className="text-lg leading-snug font-bold wrap-anywhere"><Title event={next} /></p>
            <p className="text-sm">{next.starts_on === next.ends_on ? `${formatWeekday(next.starts_on)}, ${formatDay(next.starts_on)}` : spanOf(next)}{clockOf(next)}</p>
          </div>
        </div>
      )}
      {later.length > 0 && (
        <ul className="mt-4 divide-y-2 divide-ink/15 border-t-2 border-ink/15">
          {later.map((event) => (
            <li key={event.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
              <span className="min-w-0 font-bold wrap-anywhere"><Title event={event} /></span>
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
                const [first, ...rest] = own;
                const other = rest.find((event) => !isBirthday(event));
                const isToday = cell.date === today;
                return (
                  <td key={column} aria-current={isToday ? 'date' : undefined} title={own.map(({ title }) => title).join(', ') || undefined}
                    className={`relative h-11 rounded-control text-center font-display text-lg font-bold tabular-nums sm:h-12 ${first ? `${eventKinds[first.kind].className} text-tile-ink` : `bg-paper ${column === 6 ? 'text-danger' : ''}`} ${isToday ? 'outline-3 outline-primary' : ''}`}>
                    {cell.day}
                    {isToday && <span className="sr-only">, hari ini</span>}
                    {first && <span className="sr-only">, {own.map(({ title }) => title).join(', ')}</span>}
                    {/* Seperti stiker di pojok, jadi tetap terlihat saat ulang tahunnya jatuh di hari libur. */}
                    {own.some(isBirthday) && <span aria-hidden className="absolute -top-3 -right-2 grid size-6 place-items-center rounded-pill border-2 border-tile-ink bg-tile-pink text-tile-ink"><CakeIcon size={15} weight="fill" /></span>}
                    {other && <span aria-hidden className={`absolute right-1 bottom-1 size-2.5 rounded-pill border-2 border-tile-ink ${eventKinds[other.kind].className}`} />}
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
            <DateTile event={event} />
            <div className="min-w-0">
              <p className="leading-snug font-bold wrap-anywhere"><Title event={event} /></p>
              <p className="text-sm text-muted">{eventKinds[event.kind].label}, {event.starts_on === event.ends_on ? formatWeekday(event.starts_on) : spanOf(event)}{clockOf(event)}</p>
              {event.note && <p className="mt-1 wrap-anywhere">{event.note}</p>}
            </div>
          </li>
        ))}
      </ul>
      {month !== today.slice(0, 7) && <Link {...go(today.slice(0, 7))} className="link mt-3 flex min-h-11 w-fit items-center">Kembali ke Bulan Sekarang</Link>}
    </section>
  );
}
