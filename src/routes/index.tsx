import { createFileRoute, Link } from '@tanstack/react-router';
import { EntryList, EntryMeta, EntryNumber } from '~/components/entry-list';
import { MonthTracker } from '~/components/month-tracker';
import { apiFetch, type EntrySummary, mediaUrl, type Page } from '~/lib/api';
import { categoryLabel, formatMonth, formatNumber, formatShortDay } from '~/lib/format';
import { pageHead, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';
import { categoryTotals } from '~/lib/tracker';

export const Route = createFileRoute('/')({
  loader: async () => {
    const recent = await apiFetch<Page<EntrySummary>>('/entries?per_page=6');
    // Kalender mengikuti bulan catatan terbaru, supaya tidak kosong di awal bulan.
    const month = recent.data[0]?.entry_date.slice(0, 7) ?? null;
    const tracked = month ? (await apiFetch<Page<EntrySummary>>(`/entries?per_page=100&month=${month}`)).data : [];
    return { recent, month, tracked };
  },
  head: ({ matches }) => pageHead(siteUrlOf(matches), { title: site.name, description: site.description, path: '/' }),
  component: Home,
});

function Home() {
  const { recent: { data: [latest, ...rest], meta }, month, tracked } = Route.useLoaderData();
  if (!latest || !month) {
    return (
      <div className="shell pt-16 pb-24">
        <h1 className="max-w-[14ch] text-display">Belum ada catatan</h1>
        <p className="mt-6 max-w-[45ch] text-lead text-muted">Catatan pertama akan muncul di sini setelah diterbitkan.</p>
      </div>
    );
  }
  return (
    <>
      <section className="shell grid items-center gap-x-20 gap-y-12 pt-8 sm:pt-12 lg:min-h-[min(calc(100dvh-96px),800px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:pt-0">
        <div>
          <h1 className="text-display">{site.headline}</h1>
          <p className="mt-6 max-w-[34ch] text-lead text-muted">{site.lead}</p>
          <p className="mt-8 flex flex-wrap gap-3">
            <Link to="/catatan/$slug" params={{ slug: latest.slug }} className="button button-primary">Baca {formatNumber(latest.number)}</Link>
            <Link to="/arsip" className="button button-quiet">Buka arsip</Link>
          </p>
        </div>
        <MonthTracker month={month} entries={tracked} />
      </section>

      <article className="group relative mt-(--section-gap-s) bg-moss">
        <div className="shell grid items-center gap-x-20 gap-y-10 py-(--section-gap-s) lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          {latest.cover ? (
            <img src={mediaUrl(latest.cover.id)} alt={latest.cover.alt} width={latest.cover.width} height={latest.cover.height} className="max-h-[640px] w-full rounded-image object-cover" />
          ) : (
            <EntryNumber number={latest.number} className="text-figure" />
          )}
          <div className="min-w-0">
            <h2 className="text-section">
              <Link to="/catatan/$slug" params={{ slug: latest.slug }} className="decoration-2 underline-offset-8 after:absolute after:inset-0 group-hover:underline">{latest.title}</Link>
            </h2>
            {latest.excerpt && <p className="mt-6 text-lead text-muted">{latest.excerpt}</p>}
            <div className="mt-6"><EntryMeta entry={latest} /></div>
            {latest.cover && <EntryNumber number={latest.number} className="mt-10 block text-8xl sm:text-9xl" />}
          </div>
        </div>
      </article>

      {rest.length > 0 && (
        <section aria-labelledby="sebelumnya" className="shell mt-(--section-gap)">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <h2 id="sebelumnya" className="text-section">Sebelumnya</h2>
            {meta.total > 6 && <Link to="/arsip" className="button button-quiet">Lihat semua {meta.total} catatan</Link>}
          </div>
          <EntryList entries={rest} heading="h3" />
        </section>
      )}

      <section aria-labelledby="kategori" className="mt-(--section-gap) bg-band text-on-band">
        <div className="shell grid gap-x-20 gap-y-12 py-(--section-gap-s) lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <h2 id="kategori" className="text-section">{formatMonth(month)} per kategori</h2>
          <ul className="divide-y divide-band-line border-y border-band-line">
            {categoryTotals(tracked).map(({ category, count, latest: last }) => (
              <li key={category}>
                <Link to="/arsip" search={{ kategori: category }} className="group/row grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 py-5 hover:text-leaf focus-visible:outline-leaf">
                  <span className="font-display text-section leading-none font-semibold">{categoryLabel[category]}</span>
                  <span className={`figure-number text-section ${count > 0 ? 'text-leaf' : 'text-band-muted'}`}>{count}</span>
                  <span className="mt-2 text-band-muted">{last ? `Terakhir ${formatShortDay(last.entry_date)}` : 'Belum ada bulan ini'}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
