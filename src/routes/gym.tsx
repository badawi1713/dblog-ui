import { BackLink } from '~/components/back-link';
import { createFileRoute, Link } from '@tanstack/react-router';
import { GymChart } from '~/components/gym-chart';
import { ScrollArea } from '~/components/scroll-area';
import { apiFetch, type GymExercise } from '~/lib/api';
import { formatMonth } from '~/lib/format';
import { formatValue, progressLine } from '~/lib/gym';
import { pageHead, siteUrlOf } from '~/lib/seo';

export const Route = createFileRoute('/gym')({
  validateSearch: (raw: Record<string, unknown>): { gerakan?: string | undefined } => (typeof raw.gerakan === 'string' && raw.gerakan ? { gerakan: raw.gerakan.slice(0, 200) } : {}),
  loader: async () => (await apiFetch<{ data: GymExercise[] }>('/gym-progress')).data,
  head: ({ matches, match }) => {
    const head = pageHead(siteUrlOf(matches), { title: 'Progres Gym', description: 'Beban tiap gerakan gymku dari waktu ke waktu, dihitung dari catatan latihan.', path: '/gym' });
    return Object.keys(match.search).length ? { ...head, meta: [...head.meta, { name: 'robots', content: 'noindex, follow' }] } : head;
  },
  component: Gym,
});

/** Di bawah tiga latihan belum ada progres yang bisa dibaca. */
const ENOUGH = 3;

function Gym() {
  const exercises = Route.useLoaderData();
  const { gerakan } = Route.useSearch();
  const chosen = exercises.find(({ name }) => name === gerakan) ?? exercises[0];
  if (!chosen) {
    return (
      <div className="shell pt-4 pb-24 sm:pt-8">
        <BackLink to="/arsip" className="mb-4 sm:mb-6" />
        <h1 className="text-display">Progres Gym</h1>
        <p className="panel mt-10 p-8 text-lead">Belum ada catatan gym yang bisa dihitung. <Link to="/arsip" className="link">Baca catatan lainnya</Link>.</p>
      </div>
    );
  }
  const sessions = exercises.flatMap((exercise) => exercise.sessions);
  const since = sessions.reduce((first, { date }) => (date < first ? date : first), sessions[0]!.date);
  const often = exercises.filter((exercise) => exercise.sessions.length >= ENOUGH);
  const rare = exercises.filter((exercise) => exercise.sessions.length < ENOUGH);
  return (
    <div className="shell pt-4 pb-24 sm:pt-8">
      <BackLink to="/arsip" className="mb-4 sm:mb-6" />
      <h1 className="text-display">Progres Gym</h1>
      <p className="mt-4 max-w-[55ch] text-lead text-muted">Set terberat dari tiap latihan, dibaca dari {new Set(sessions.map(({ slug }) => slug)).size} catatan gym sejak {formatMonth(since)}.</p>
      <div className="mt-12 grid items-start gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <section id="grafik" aria-labelledby="judul-grafik" className="panel min-w-0 scroll-mt-4 p-5 sm:p-8 lg:sticky lg:top-8">
          <h2 id="judul-grafik" className="text-section">{chosen.name}</h2>
          <p className="mt-2 text-lg">{progressLine(chosen)}{chosen.assisted && ' Makin kecil bantuannya, makin kuat.'}</p>
          <div className="mt-6"><GymChart key={chosen.name} exercise={chosen} /></div>
        </section>
        <section aria-labelledby="judul-gerakan" className="min-w-0">
          <h2 id="judul-gerakan" className="text-title">Pilih gerakan</h2>
          {/* Digulir di kotaknya sendiri seperti daftar Log, supaya grafiknya tetap dekat. */}
          <ScrollArea id="daftar-gerakan" label="Daftar gerakan" className="mt-4">
          <Exercises exercises={often.length > 0 ? often : exercises} chosen={chosen} />
          {often.length > 0 && rare.length > 0 && (
            <details className="mt-4" open={rare.includes(chosen)}>
              <summary className="link w-fit py-2.5">{rare.length} gerakan yang baru dicoba sekali atau dua kali</summary>
              <Exercises exercises={rare} chosen={chosen} />
            </details>
          )}
          </ScrollArea>
        </section>
      </div>
    </div>
  );
}

function Exercises({ exercises, chosen }: { exercises: GymExercise[]; chosen: GymExercise }) {
  return (
    <ul className="divide-y-2 divide-line border-y-2 border-line">
      {exercises.map((exercise) => (
        <li key={exercise.name}>
          <Link to="/gym" hash="grafik" resetScroll={false} search={{ gerakan: exercise.name }} activeOptions={{ exact: true }} aria-current={exercise === chosen ? 'true' : undefined} className="relative flex min-h-14 items-center justify-between gap-4 px-3 py-2.5 hover:bg-moss aria-[current=true]:bg-moss">
            <span className="min-w-0"><span className="block font-bold wrap-anywhere">{exercise.name}</span><span className="text-sm text-muted">{exercise.sessions.length} latihan</span></span>
            <span className="shrink-0 text-right font-display text-lg font-bold tabular-nums"><span className="sr-only">Rekor </span>{formatValue(exercise, exercise.best)}{exercise.assisted && <span className="block font-sans text-sm font-normal text-muted">bantuan</span>}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
