import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { EntryMeta, EntryNumber } from '~/components/entry-list';
import { HoursChart } from '~/components/hours-chart';
import { ApiError, apiFetch, type DailyHours, type EntryDetail, mediaSrcSet, mediaUrl } from '~/lib/api';
import { formatDay } from '~/lib/format';
import { hasHours } from '~/lib/hours';
import { renderMarkdown } from '~/lib/markdown';
import { entryHead, siteUrlOf } from '~/lib/seo';

export const Route = createFileRoute('/catatan/$slug')({
  loader: async ({ params }) => {
    try {
      const { data: entry } = await apiFetch<{ data: EntryDetail }>(`/entries/${encodeURIComponent(params.slug)}`);
      // Grafik jam hanya untuk catatan ngoding. Kalau gagal dimuat, catatannya tetap tampil.
      const hours = entry.slug === `ngoding-${entry.entry_date}`
        ? await apiFetch<{ data: DailyHours[] }>(`/daily-hours?month=${entry.entry_date.slice(0, 7)}`).then(({ data }) => data.find(({ date }) => date === entry.entry_date), () => undefined)
        : undefined;
      return { entry, hours };
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound();
      throw error;
    }
  },
  head: ({ loaderData, matches }) => (loaderData ? entryHead(siteUrlOf(matches), loaderData.entry) : {}),
  component: Entry,
});

function Entry() {
  const { entry, hours } = Route.useLoaderData();
  return (
    <article className="shell pt-6 pb-24 sm:pt-12">
      <header className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-end">
        <EntryNumber number={entry.number} className="text-8xl sm:text-9xl lg:text-[clamp(9rem,15vw,14rem)]" />
        <div className="min-w-0">
          <h1 className="text-display">{entry.title}</h1>
          {entry.excerpt && <p className="mt-6 max-w-[45ch] text-lead text-muted">{entry.excerpt}</p>}
          <div className="mt-6"><EntryMeta entry={entry} /></div>
        </div>
      </header>
      {/* Lebar foto mengikuti `sizes`, jadi dibatasi lebar aslinya supaya foto kecil tidak ditarik sampai pecah. */}
      {/* Gambar ditampilkan utuh, karena memotong gambar atau foto latihan bisa menghilangkan bagian pentingnya. */}
      {entry.cover && (
        <div className="stripes mt-12 overflow-hidden rounded-panel bg-moss px-5 py-12 sm:mt-16 sm:py-16">
          <figure className="polaroid animate-hang" style={{ viewTransitionName: `foto-${entry.id}`, viewTransitionClass: 'foto' }}>
            <img src={mediaUrl(entry.cover.id)} srcSet={mediaSrcSet(entry.cover)} sizes={`min(${entry.cover.width}px, 860px, 90vw)`} alt={entry.cover.alt} width={entry.cover.width} height={entry.cover.height} fetchPriority="high" className="h-auto max-h-[75dvh] w-auto max-w-full" />
            <figcaption className="pt-2 text-center font-display text-lg font-bold sm:pt-3 sm:text-2xl">{formatDay(entry.entry_date)}</figcaption>
          </figure>
        </div>
      )}
      <div className="mt-12 grid gap-x-16 sm:mt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <div className="min-w-0 lg:col-start-2">
          {/* renderMarkdown mematikan HTML mentah, lihat lib/markdown.ts dan tesnya. */}
          {hasHours(hours) && <section aria-label="Jam per jam" className="panel mb-10 p-5 sm:p-8"><HoursChart day={hours} /></section>}
          <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(entry.body_md) }} />
          {entry.tags.length > 0 && (
            <ul aria-label="Tag" className="mt-16 flex flex-wrap gap-x-6 border-t-2 border-line pt-4">
              {entry.tags.map((tag) => <li key={tag.slug}><Link to="/arsip" search={{ tag: tag.slug }} className="link flex min-h-11 items-center text-lg">{tag.name}</Link></li>)}
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}
