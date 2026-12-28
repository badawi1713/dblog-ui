import { Link } from '@tanstack/react-router';
import { type PointerEvent, useState } from 'react';
import { ScrollArea } from '~/components/scroll-area';
import type { GymExercise } from '~/lib/api';
import { formatDay, formatShortDay } from '~/lib/format';
import { axis, formatValue, points, usesWeight, valueOf } from '~/lib/gym';

/** Set terberat tiap latihan. Titik terdekat dengan mouse atau jari ditulis di atas grafiknya. Tabelnya memuat angka yang sama untuk keyboard. */
export function GymChart({ exercise }: { exercise: GymExercise }) {
  const [active, setActive] = useState<number | null>(null);
  const all = points(exercise);
  const { top, ticks } = axis(Math.max(...exercise.sessions.map((session) => valueOf(exercise, session))));
  const best = all.findIndex(({ session }) => session === exercise.best || session.slug === exercise.best.slug);
  const shown = all[active ?? best]!;
  const pick = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    setActive(all.reduce((near, point, i) => (Math.abs(point.x - x) < Math.abs(all[near]!.x - x) ? i : near), 0));
  };
  return (
    <div>
      <p className="min-h-14"><span className="font-bold">{active === null || active === best ? 'Rekor' : 'Set terberat'}: {formatValue(exercise, shown.session)}{usesWeight(exercise) && `, ${shown.session.reps} repetisi`}</span><br /><span className="text-muted">{formatDay(shown.session.date)}</span></p>
      {all.length > 1 && (
        <div aria-hidden className="mt-6 mr-2 mb-10 ml-12">
          <div className="relative h-56 touch-pan-y sm:h-72" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setActive(null)}>
            {ticks.map((tick) => (
              <span key={tick} style={{ bottom: `${(tick / top) * 100}%` }} className="absolute inset-x-0 border-t border-line">
                <span className="absolute right-full -translate-y-1/2 pr-3 text-sm text-muted tabular-nums">{tick.toLocaleString('id-ID')}</span>
              </span>
            ))}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible text-chart-coding">
              <polyline points={all.map(({ x, y }) => `${x},${y}`).join(' ')} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            </svg>
            <span style={{ left: `${shown.x}%` }} className="absolute inset-y-0 border-l border-field" />
            {all.map(({ session, x, y }, i) => <span key={`${session.slug}-${i}`} data-point style={{ left: `${x}%`, top: `${y}%` }} className={`absolute -translate-1/2 rounded-pill bg-chart-coding ${i === (active ?? best) ? 'z-1 size-4.5 border-2 border-raised' : 'size-1.5'}`} />)}
          </div>
          <p className="mt-3 flex justify-between text-sm text-muted"><span>{formatShortDay(exercise.sessions[0]!.date)}</span><span>{formatShortDay(exercise.sessions.at(-1)!.date)}</span></p>
        </div>
      )}
      <details>
        <summary className="link w-fit py-2.5">Lihat semua latihannya</summary>
        {/* Daftarnya terus bertambah, jadi digulir di kotaknya sendiri. Judul kolomnya menempel, jadi ujung atasnya tidak dipudarkan. */}
        <ScrollArea id="latihan-gerakan" label="Semua latihan" className="mt-2 max-h-80! max-w-lg [--above:0px]!">
        <table className="w-full border-separate border-spacing-0 text-left tabular-nums">
          <thead><tr>{['Tanggal', usesWeight(exercise) ? (exercise.assisted ? 'Bantuan' : 'Beban') : 'Repetisi', ...(usesWeight(exercise) ? ['Repetisi'] : [])].map((name) => <th key={name} scope="col" className="sticky top-0 z-1 border-b-2 border-line bg-raised py-1.5 pr-4">{name}</th>)}</tr></thead>
          <tbody>
            {exercise.sessions.toReversed().map((session, i) => (
              <tr key={`${session.slug}-${i}`}>
                <th scope="row" className="pr-4 font-normal"><Link to="/catatan/$slug" params={{ slug: session.slug }} className="link inline-flex min-h-11 items-center">{formatDay(session.date)}</Link></th>
                <td className="pr-4">{formatValue(exercise, session)}</td>{usesWeight(exercise) && <td>{session.reps}</td>}
              </tr>
            ))}
          </tbody>
        </table>
        </ScrollArea>
      </details>
    </div>
  );
}
