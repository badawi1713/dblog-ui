import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { BackLink } from '~/components/back-link';
import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { EntryMeta, EntryNumber } from '~/components/entry-list';
import { BookProgress } from '~/components/book-progress';
import { StudyBar } from '~/components/course-progress';
import { NoteMonth } from '~/components/note-month';
import { HoursChart } from '~/components/hours-chart';
import { ApiError, apiFetch, type DailyHours, type EntryDetail, type EntrySummary, mediaSrcSet, mediaUrl, type Neighbor, type Neighbors, type Page } from '~/lib/api';
import { formatDay } from '~/lib/format';
import { hasHours } from '~/lib/hours';
import { PokemonCredit } from '~/components/pokemon-team';
import { ShareButton } from '~/components/share-button';
import { renderMarkdown } from '~/lib/markdown';
import { entryHead, siteUrlOf } from '~/lib/seo';

export const Route = createFileRoute('/catatan/$slug')({
  loader: async ({ params }) => {
    try {
      const path = `/entries/${encodeURIComponent(params.slug)}`;
      const [{ data: entry }, { data: beside }] = await Promise.all([
        apiFetch<{ data: EntryDetail }>(path),
        // Pelengkap saja, jadi catatannya tetap terbuka walau tetangganya gagal dimuat.
        apiFetch<{ data: Neighbors }>(`${path}/neighbors`).catch(() => ({ data: { older: null, newer: null } })),
      ]);
      // Grafik jam hanya untuk catatan ngoding. Kalau gagal dimuat, catatannya tetap tampil.
      const month = entry.entry_date.slice(0, 7);
      const [hours, tracked] = await Promise.all([
        entry.slug === `ngoding-${entry.entry_date}`
          ? apiFetch<{ data: DailyHours[] }>(`/daily-hours?month=${month}`).then(({ data }) => data.find(({ date }) => date === entry.entry_date), () => undefined)
          : undefined,
        apiFetch<Page<EntrySummary>>(`/entries?per_page=100&month=${month}`).then(({ data }) => data, () => []),
      ]);
      return { entry, hours, beside, tracked };
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound();
      throw error;
    }
  },
  head: ({ loaderData, matches }) => (loaderData ? entryHead(siteUrlOf(matches), loaderData.entry) : {}),
  component: Entry,
});

function Entry() {
  const { entry, hours, beside, tracked } = Route.useLoaderData();
  return (
    <article className="shell pt-4 pb-24 sm:pt-8">
      <BackLink to="/arsip" className="mb-4 sm:mb-6" />
      <header className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-end">
        <EntryNumber number={entry.number} className="text-8xl sm:text-9xl lg:text-[clamp(9rem,15vw,14rem)]" />
        <div className="min-w-0">
          <h1 className="text-display">{entry.title}</h1>
          {entry.excerpt && <p className="mt-6 max-w-[45ch] text-lead text-muted">{entry.excerpt}</p>}
          <div className="mt-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-4"><EntryMeta entry={entry} /><ShareButton key={entry.id} title={entry.title} /></div>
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
      <div className="mt-12 grid items-start gap-x-16 sm:mt-16 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <NoteMonth entry={entry} entries={tracked} />
        <div className="min-w-0 lg:col-start-2">
          {/* renderMarkdown mematikan HTML mentah, lihat lib/markdown.ts dan tesnya. */}
          {hasHours(hours) && <section aria-label="Jam per jam" className="panel mb-10 p-5 sm:p-8"><HoursChart day={hours} /></section>}
          {entry.book && <section aria-label="Buku yang dibaca" className="panel mb-10 p-5 sm:p-6"><BookProgress book={entry.book} />{entry.status === 'publik' && <Link to="/rak" search={{ tahun: Number(entry.entry_date.slice(0, 4)) }} className="link mt-4 flex min-h-11 w-fit items-center">Lihat rak buku</Link>}</section>}
          {entry.course && (
            <section aria-label="Mata kuliah" className="panel mb-10 p-5 sm:p-6">
              <p className="mb-4 font-display text-title leading-tight font-bold wrap-anywhere">{entry.course.name}</p>
              <StudyBar passed={entry.course.passed} lessons={entry.course.lessons} minutes={entry.course.minutes} />
            </section>
          )}
          <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(entry.body_md) }} />
          {entry.body_md.includes('/api/v1/pokedex/') && <PokemonCredit className="mt-10" />}
          {entry.tags.length > 0 && (
            <ul aria-label="Tag" className="mt-16 flex flex-wrap gap-x-6 border-t-2 border-line pt-4">
              {entry.tags.map((tag) => <li key={tag.slug}><Link to="/arsip" search={{ tag: tag.slug }} className="link flex min-h-11 items-center text-lg">{tag.name}</Link></li>)}
            </ul>
          )}
          {entry.category.slug === 'gym' && <p className="mt-10"><Link to="/gym" className="button button-quiet">Lihat Progres Gym</Link></p>}
        </div>
      </div>
      {(beside.older || beside.newer) && (
        <nav aria-label={`Catatan ${entry.category.name} lainnya`} className="mt-20 grid gap-4 sm:grid-cols-2">
          {beside.older && <Beside entry={beside.older} category={entry.category.name} />}
          {beside.newer && <Beside entry={beside.newer} category={entry.category.name} newer />}
        </nav>
      )}
    </article>
  );
}

/** Panahnya menunjukkan arah waktu: kiri lebih lama, kanan lebih baru. */
function Beside({ entry, category, newer = false }: { entry: Neighbor; category: string; newer?: boolean }) {
  const Arrow = newer ? CaretRightIcon : CaretLeftIcon;
  return (
    <Link to="/catatan/$slug" params={{ slug: entry.slug }} rel={newer ? 'next' : 'prev'} className={`group flex items-center gap-4 rounded-image border-2 border-line bg-raised p-5 hover:border-primary active:translate-y-px ${newer ? 'flex-row-reverse text-right sm:col-start-2' : ''}`}>
      <Arrow aria-hidden size={24} weight="bold" className="shrink-0 text-primary" />
      <span className="min-w-0 flex-1">
        <span className="block text-muted">{category} {newer ? 'berikutnya' : 'sebelumnya'}</span>
        <span className="mt-1 line-clamp-2 font-display text-xl leading-tight font-bold group-hover:underline">{entry.title}</span>
        <span className="mt-1 block text-sm text-muted">{formatDay(entry.entry_date)}</span>
      </span>
    </Link>
  );
}
