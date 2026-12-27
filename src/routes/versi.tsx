import { createFileRoute } from '@tanstack/react-router';
import { releases } from '~/lib/changelog';
import { formatDay } from '~/lib/format';
import { pageHead, siteUrlOf } from '~/lib/seo';

export const Route = createFileRoute('/versi')({
  head: ({ matches }) => pageHead(siteUrlOf(matches), { title: 'Riwayat Versi', description: 'Ringkasan perubahan di db-log, dari versi terbaru.', path: '/versi' }),
  component: Versions,
});

function Versions() {
  return (
    <div className="shell pt-8 sm:pt-16">
      <h1 className="text-display">Riwayat Versi</h1>
      <p className="mt-3 text-lead text-muted">Yang berubah di website ini, dari yang terbaru.</p>
      <ol className="mt-10 max-w-3xl divide-y-2 divide-line">
        {releases.map(({ version, date, title, changes }, i) => (
          <li key={version} className="grid gap-x-10 gap-y-3 py-7 sm:grid-cols-[11rem_minmax(0,1fr)]">
            <div>
              <p className="font-display text-2xl leading-tight font-bold">{version}</p>
              <p className="text-muted"><time dateTime={date}>{formatDay(date)}</time></p>
              {i === 0 && <p className="font-bold text-primary">Versi sekarang</p>}
            </div>
            <div className="min-w-0">
              <h2 className="text-xl">{title}</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-muted">{changes.map((change) => <li key={change}>{change}</li>)}</ul>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
