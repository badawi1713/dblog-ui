import { formatHours } from '~/lib/hours';
import { peakHour } from '~/lib/recap';

const pad = (hour: number) => String(hour).padStart(2, '0');

/** Total ngoding setahun di tiap jam. Hanya jam tersibuk yang diberi angka, sisanya ada saat disorot dan di daftarnya. */
export function YearHours({ byHour }: { byHour: number[] }) {
  const peak = peakHour(byHour);
  const max = byHour[peak]!;
  return (
    <div>
      <div aria-hidden className="mt-10 grid h-56 grid-cols-24 border-b-2 border-line sm:h-72">
        {byHour.map((minutes, hour) => (
          <span key={hour} title={`${pad(hour)}.00: ${formatHours(minutes)}`} className="relative flex items-end justify-center hover:bg-ink/10">
            <span data-bar="setahun" style={{ height: `${(minutes / max) * 100}%` }} className={`relative w-[72%] rounded-t-sm bg-chart-coding ${hour === peak ? '' : 'opacity-55'}`}>
              {hour === peak && <span className="absolute bottom-full left-1/2 -translate-x-1/2 pb-1 text-sm font-bold whitespace-nowrap">{formatHours(minutes)}</span>}
            </span>
            {(hour % 6 === 0 || hour === 23) && <span className="absolute inset-x-0 top-full flex justify-center pt-2 text-sm text-muted tabular-nums">{pad(hour)}</span>}
          </span>
        ))}
      </div>
      <details className="mt-12">
        <summary className="link w-fit py-2.5">Lihat angkanya</summary>
        {/* Dibagi beberapa kolom, supaya 24 jam terlihat sekaligus tanpa banyak menggulir. */}
        <ul className="mt-3 grid max-w-3xl grid-flow-col grid-rows-12 gap-x-8 tabular-nums sm:grid-rows-6 sm:gap-x-12">
          {byHour.map((minutes, hour) => <li key={hour} className="flex justify-between gap-3 border-b-2 border-line py-1.5"><span className="text-muted">{pad(hour)}.00</span><span className={hour === peak ? 'font-bold' : ''}>{formatHours(minutes)}</span></li>)}
        </ul>
      </details>
    </div>
  );
}
