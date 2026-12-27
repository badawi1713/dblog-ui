import { MoonStarsIcon, SunIcon } from '@phosphor-icons/react';
import type { DailyHours } from '~/lib/api';
import { dayParts, hoursSummary, smoothLine } from '~/lib/hours';

const pad = (n: number) => String(n).padStart(2, '0');
const series = [{ key: 'coding', name: 'Ngoding', color: 'bg-chart-coding', swatch: 'h-3.5 w-2 rounded-t-sm' }, { key: 'screen', name: 'Layar laptop', color: 'border-chart-screen bg-chart-screen/30', swatch: 'h-3 w-4 border-t-2' }] as const;
const ticks = [0, 30, 60];

/** Menit per jam untuk satu hari: ngoding sebagai batang, layar laptop sebagai area di belakangnya. `compact` dipakai di daftar kecil pada kalender. */
export function HoursChart({ day, compact = false, summary = false }: { day: DailyHours; compact?: boolean; summary?: boolean }) {
  // Jam layar hanya tersimpan untuk hari yang sempat dicatat. Tanpa datanya, warnanya tidak perlu dijelaskan.
  const shown = series.filter(({ key }) => day[key]);
  return (
    <div>
      {/* Totalnya tidak diulang kalau sudah tertulis di cuplikan catatan ngodingnya. */}
      {summary && <p className="mb-2 text-sm">{hoursSummary(day)}</p>}
      {shown.length > 1 && (
        <ul aria-label="Keterangan warna" className={`flex flex-wrap gap-x-5 gap-y-1 ${compact ? 'text-sm' : ''}`}>
          {shown.map(({ key, name, color, swatch }) => <li key={key} className="flex items-center gap-2 font-bold"><span aria-hidden className={`${swatch} ${color}`} />{name}</li>)}
        </ul>
      )}
      <div aria-hidden className={`relative mt-10 ml-8 ${compact ? 'mb-20 h-24' : 'mb-24 h-48'}`}>
        {ticks.map((tick) => (
          <span key={tick} style={{ bottom: `${(tick / 60) * 100}%` }} className="absolute inset-x-0 border-t border-line">
            <span className="absolute right-full -translate-y-1/2 pr-2 text-sm text-muted tabular-nums">{tick}</span>
          </span>
        ))}
        <span className="absolute -left-8 bottom-full pb-3 text-sm text-muted">menit</span>
        <div className="absolute inset-0 grid grid-cols-24">
          {dayParts.map(({ from, to, dark }) => <span key={from} style={{ gridColumn: `${from + 1} / ${to + 1}` }} className={dark ? 'bg-sky/60' : ''} />)}
        </div>
        {day.screen && (
          <svg data-area="screen" viewBox="0 0 24 60" preserveAspectRatio="none" className="absolute inset-0 size-full text-chart-screen">
            <path d={`${smoothLine(day.screen)}V60H0Z`} fill="currentColor" fillOpacity={0.3} />
            <path d={smoothLine(day.screen)} fill="none" stroke="currentColor" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        <div className="relative grid h-full grid-cols-24">
          {Array.from({ length: 24 }, (_, hour) => (
            <span key={hour} className="relative flex items-end justify-center hover:bg-ink/10" title={`${pad(hour)}.00: ${shown.map(({ key, name }) => `${name.toLowerCase()} ${day[key]![hour]} menit`).join(', ')}`}>
              {day.coding && <span data-bar="coding" style={{ height: `${Math.min(1, day.coding[hour]! / 60) * 100}%` }} className="w-[60%] rounded-t-sm bg-chart-coding" />}
              {(hour % 6 === 0 || hour === 23) && <span className="absolute inset-x-0 top-full flex justify-center pt-2 text-sm text-muted tabular-nums">{pad(hour)}</span>}
            </span>
          ))}
        </div>
        <div className={`absolute inset-x-0 top-full mt-8 grid grid-cols-24 text-xs font-bold ${compact ? '' : 'sm:text-sm'}`}>
          {dayParts.map(({ name, from, to, dark }) => (
            <span key={from} style={{ gridColumn: `${from + 1} / ${to + 1}` }} className="flex flex-col items-center gap-0.5 border-l border-line first:border-l-0">
              {dark ? <MoonStarsIcon size={16} weight="fill" /> : <SunIcon size={16} weight="fill" />}{name}
            </span>
          ))}
        </div>
      </div>
      {!compact && (
        <>
          <details>
            <summary className="link w-fit py-2">Lihat angkanya</summary>
            <table className="mt-2 w-full max-w-md text-left tabular-nums">
              <thead><tr>{['Jam', ...shown.map(({ name }) => name)].map((name) => <th key={name} scope="col" className="border-b-2 border-line py-1.5">{name}</th>)}</tr></thead>
              <tbody>
                {Array.from({ length: 24 }, (_, hour) => hour).filter((hour) => shown.some(({ key }) => day[key]![hour])).map((hour) => (
                  <tr key={hour}><th scope="row" className="py-1 font-normal">{pad(hour)}.00</th>{shown.map(({ key }) => <td key={key}>{day[key]![hour]} menit</td>)}</tr>
                ))}
              </tbody>
            </table>
          </details>
          <p className="mt-6 max-w-[65ch] text-sm text-muted">Semuanya perkiraan. Ngoding dihitung dari jarak antar commit, dan layar dari lamanya layar laptop menyala. HP nggak ikut dihitung.</p>
        </>
      )}
    </div>
  );
}
