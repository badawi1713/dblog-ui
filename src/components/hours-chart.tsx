import { MoonStarsIcon, SunIcon } from '@phosphor-icons/react';
import { type ReactNode, useState } from 'react';
import type { DailyHours } from '~/lib/api';
import { formatShortDay } from '~/lib/format';
import { axisHours, dayParts, formatHours, totalMinutes } from '~/lib/hours';

const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: 'UTC' });
const pad = (n: number) => String(n).padStart(2, '0');
const series = [{ key: 'coding', name: 'Ngoding', color: 'bg-chart-coding' }, { key: 'screen', name: 'Layar laptop', color: 'bg-chart-screen' }] as const;

/** Jam ngoding dan layar. Kiri per hari, kanan rincian jam 00 sampai 23 untuk hari yang dipilih. */
export function HoursChart({ days, today }: { days: DailyHours[]; today: string }) {
  const [picked, setPicked] = useState(() => days.findLast((day) => day.coding || day.screen)?.date ?? today);
  const day = days.find(({ date }) => date === picked) ?? days.at(-1)!;
  const top = axisHours(days);
  const summary = (item: DailyHours) => series.map(({ key, name }) => `${name.toLowerCase()} ${formatHours(totalMinutes(item[key]))}`).join(', ');
  return (
    <div className="panel p-5 sm:p-8">
      <ul aria-label="Keterangan warna" className="mb-6 flex flex-wrap gap-x-6 gap-y-2">
        {series.map(({ key, name, color }) => <li key={key} className="flex items-center gap-2 font-bold"><span aria-hidden className={`size-3.5 rounded-sm ${color}`} />{name}</li>)}
      </ul>
      <div className="grid gap-x-14 gap-y-12 lg:grid-cols-2">
        <section aria-labelledby="grafik-hari" className="min-w-0">
          <h3 id="grafik-hari" className="font-display text-title font-bold">Per hari</h3>
          <p className="text-muted">Pilih harinya buat lihat rincian per jam.</p>
          <Plot ticks={[0, top / 3, (top * 2) / 3, top]} unit="jam">
            <div role="group" aria-label="Pilih hari" className="grid h-full grid-cols-7">
              {days.map((item) => (
                <button key={item.date} type="button" aria-pressed={item.date === day.date} aria-label={`${formatShortDay(item.date)}: ${summary(item)}`} onClick={() => setPicked(item.date)}
                  className="group/hari relative rounded-t-control hover:bg-moss/60 aria-pressed:bg-moss">
                  <Bars values={series.map(({ key }) => (totalMinutes(item[key]) ?? 0) / 60 / top)} className="w-[min(40%,20px)]" />
                  <span className={`absolute inset-x-0 top-full pt-2 text-center text-sm leading-tight ${item.date === day.date ? 'font-bold' : 'text-muted'}`}>{weekday.format(new Date(`${item.date}T00:00:00Z`))}<span className="block tabular-nums">{Number(item.date.slice(8))}</span></span>
                </button>
              ))}
            </div>
          </Plot>
        </section>
        <section aria-labelledby="grafik-jam" className="min-w-0">
          <h3 id="grafik-jam" className="font-display text-title font-bold">{formatShortDay(day.date)}{day.date === today && ', sejauh ini'}</h3>
          <p aria-live="polite" className="text-muted">{summary(day).replace(/^./, (letter) => letter.toUpperCase())}</p>
          <Plot ticks={[0, 30, 60]} unit="menit">
            <div aria-hidden className="absolute inset-0 grid grid-cols-24">
              {dayParts.map(({ from, to, dark }) => <span key={from} style={{ gridColumn: `${from + 1} / ${to + 1}` }} className={dark ? 'bg-sky/60' : ''} />)}
            </div>
            <div aria-hidden className="relative grid h-full grid-cols-24">
              {Array.from({ length: 24 }, (_, hour) => (
                <span key={hour} className="relative hover:bg-moss" title={`${pad(hour)}.00: ${series.map(({ key, name }) => `${name.toLowerCase()} ${day[key]?.[hour] ?? 0} menit`).join(', ')}`}>
                  <Bars values={series.map(({ key }) => (day[key]?.[hour] ?? 0) / 60)} className="w-[38%]" />
                  {(hour % 6 === 0 || hour === 23) && <span className="absolute inset-x-0 top-full flex justify-center pt-2 text-sm text-muted tabular-nums">{pad(hour)}</span>}
                </span>
              ))}
            </div>
            <div aria-hidden className="absolute inset-x-0 top-full mt-8 grid grid-cols-24 text-xs font-bold sm:text-sm">
              {dayParts.map(({ name, from, to, dark }) => (
                <span key={from} style={{ gridColumn: `${from + 1} / ${to + 1}` }} className="flex flex-col items-center gap-0.5 border-l border-line first:border-l-0">
                  {dark ? <MoonStarsIcon size={16} weight="fill" /> : <SunIcon size={16} weight="fill" />}{name}
                </span>
              ))}
            </div>
          </Plot>
          <details className="mt-28">
            <summary className="link w-fit py-2">Lihat angkanya</summary>
            <table className="mt-2 w-full text-left tabular-nums">
              <thead><tr>{['Jam', ...series.map(({ name }) => name)].map((name) => <th key={name} scope="col" className="border-b-2 border-line py-1.5">{name}</th>)}</tr></thead>
              <tbody>
                {Array.from({ length: 24 }, (_, hour) => hour).filter((hour) => day.coding?.[hour] || day.screen?.[hour]).map((hour) => (
                  <tr key={hour}><th scope="row" className="py-1 font-normal">{pad(hour)}.00</th>{series.map(({ key }) => <td key={key}>{day[key] ? `${day[key][hour]} menit` : 'belum tercatat'}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </details>
        </section>
      </div>
      <p className="mt-8 max-w-[65ch] text-sm text-muted">Semuanya perkiraan. Ngoding dihitung dari jarak antar commit, dan layar dari lamanya layar laptop menyala. HP nggak ikut dihitung.</p>
    </div>
  );
}

/** Bidang gambar dengan sumbu tegak. Ruang di bawahnya dipakai label sumbu datar. */
function Plot({ ticks, unit, children }: { ticks: number[]; unit: string; children: ReactNode }) {
  const top = ticks.at(-1)!;
  return (
    <div className="relative mt-12 mb-12 ml-9 h-48">
      <div aria-hidden className="absolute inset-0">
        {ticks.map((tick) => (
          <span key={tick} style={{ bottom: `${(tick / top) * 100}%` }} className="absolute inset-x-0 border-t border-line">
            <span className="absolute right-full -translate-y-1/2 pr-2 text-sm text-muted tabular-nums">{tick}</span>
          </span>
        ))}
        <span className="absolute -left-9 bottom-full pb-3 text-sm text-muted">{unit}</span>
      </div>
      {children}
    </div>
  );
}

function Bars({ values, className }: { values: number[]; className: string }) {
  return (
    <span aria-hidden className="absolute inset-0 flex items-end justify-center gap-0.5">
      {values.map((value, i) => <span key={series[i]!.key} data-bar={series[i]!.key} style={{ height: `${Math.min(1, value) * 100}%` }} className={`rounded-t-sm ${series[i]!.color} ${className}`} />)}
    </span>
  );
}
