import { createFileRoute, Link } from '@tanstack/react-router';
import { EntryList, EntryMeta } from '~/components/entry-list';
import { apiFetch, type EntrySummary, mediaUrl, type Page } from '~/lib/api';
import { pageHead, siteUrlOf } from '~/lib/seo';
import { site } from '~/lib/site';

export const Route = createFileRoute('/')({
  loader: () => apiFetch<Page<EntrySummary>>('/entries?per_page=7'),
  head: ({ matches }) => pageHead(siteUrlOf(matches), { title: site.name, description: site.description, path: '/' }),
  component: Home,
});

function Home() {
  const { data: [latest, ...rest], meta } = Route.useLoaderData();
  if (!latest) {
    return (
      <div className="shell max-w-2xl pt-12">
        <h1 className="text-3xl font-semibold">Belum ada catatan</h1>
        <p className="mt-4 text-lg text-muted">Catatan pertama akan muncul di sini setelah diterbitkan.</p>
      </div>
    );
  }
  return (
    <div className="shell grid gap-12 pt-6 sm:pt-10 lg:grid-cols-[7fr_5fr] lg:gap-16">
      <h1 className="sr-only">Catatan terbaru</h1>
      <article className="group relative self-start">
        <EntryMeta entry={latest} />
        <h2 className="mt-3 text-4xl leading-[1.1] font-semibold wrap-anywhere sm:text-5xl">
          <Link to="/catatan/$slug" params={{ slug: latest.slug }} className="after:absolute after:inset-0 group-hover:text-primary">{latest.title}</Link>
        </h2>
        {latest.excerpt && <p className="mt-5 max-w-prose text-xl leading-relaxed text-muted">{latest.excerpt}</p>}
        {latest.cover && (
          <img src={mediaUrl(latest.cover.id)} alt={latest.cover.alt} width={latest.cover.width} height={latest.cover.height} fetchPriority="high" className="mt-8 max-h-[70vh] w-full rounded-image object-cover" />
        )}
      </article>
      {rest.length > 0 && (
        <section aria-labelledby="sebelumnya">
          <h2 id="sebelumnya" className="mb-4 text-lg font-medium">Sebelumnya</h2>
          <EntryList entries={rest} heading="h3" />
          {meta.total > 7 && <p className="mt-6"><Link to="/arsip" className="button button-quiet">Lihat semua {meta.total} catatan</Link></p>}
        </section>
      )}
    </div>
  );
}
