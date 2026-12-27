import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { EntryMeta } from '~/components/entry-list';
import { ApiError, apiFetch, type EntryDetail, mediaUrl } from '~/lib/api';
import { renderMarkdown } from '~/lib/markdown';
import { entryHead, siteUrlOf } from '~/lib/seo';

export const Route = createFileRoute('/catatan/$slug')({
  loader: async ({ params }) => {
    try {
      return (await apiFetch<{ data: EntryDetail }>(`/entries/${encodeURIComponent(params.slug)}`)).data;
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound();
      throw error;
    }
  },
  head: ({ loaderData, matches }) => (loaderData ? entryHead(siteUrlOf(matches), loaderData) : {}),
  component: Entry,
});

function Entry() {
  const entry = Route.useLoaderData();
  return (
    <article className="shell max-w-[760px] pt-6 sm:pt-10">
      <EntryMeta entry={entry} />
      <h1 className="mt-3 text-4xl leading-[1.1] font-semibold wrap-anywhere sm:text-5xl">{entry.title}</h1>
      {entry.excerpt && <p className="mt-5 text-xl leading-relaxed text-muted">{entry.excerpt}</p>}
      {entry.cover && <img src={mediaUrl(entry.cover.id)} alt={entry.cover.alt} width={entry.cover.width} height={entry.cover.height} fetchPriority="high" className="mt-8 h-auto w-full rounded-image" />}
      {/* renderMarkdown mematikan HTML mentah, lihat lib/markdown.ts dan tesnya. */}
      <div className="prose mt-10" dangerouslySetInnerHTML={{ __html: renderMarkdown(entry.body_md) }} />
      {entry.tags.length > 0 && (
        <ul aria-label="Tag" className="mt-12 flex flex-wrap gap-x-5 border-t border-line pt-4">
          {entry.tags.map((tag) => <li key={tag.slug}><Link to="/arsip" search={{ tag: tag.slug }} className="link flex min-h-11 items-center">{tag.name}</Link></li>)}
        </ul>
      )}
    </article>
  );
}
