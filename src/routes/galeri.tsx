import { createFileRoute, Link } from '@tanstack/react-router';
import { CategoryTile } from '~/components/category';
import { Gallery } from '~/components/gallery';
import { Pages } from '~/components/pages';
import { LogSkeleton } from '~/components/skeletons';
import { apiFetch, type Category, type EntrySummary, mediaUrl, type Page, query } from '~/lib/api';
import { pageHead, siteUrlOf } from '~/lib/seo';

interface Search { kategori?: string; halaman?: number }

const PER_PAGE = 24;

export const Route = createFileRoute('/galeri')({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const page = Number(raw.halaman);
    const search: Search = {};
    if (typeof raw.kategori === 'string' && raw.kategori.trim()) search.kategori = raw.kategori.trim().slice(0, 80);
    if (Number.isInteger(page) && page > 1 && page <= 10_000) search.halaman = page;
    return search;
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [entries, categories] = await Promise.all([
      apiFetch<Page<EntrySummary>>(`/entries${query({ gallery: 'true', category: deps.kategori, page: deps.halaman, per_page: PER_PAGE })}`),
      apiFetch<{ data: Category[] }>('/categories'),
    ]);
    return { entries, categories: categories.data.filter((category) => category.show_in_gallery) };
  },
  head: ({ matches, match, loaderData }) => {
    const cover = loaderData?.entries.data[0]?.cover;
    const head = pageHead(siteUrlOf(matches), { title: 'Galeri', description: 'Semua gambar dari catatanku, dari yang terbaru.', path: '/galeri', ...(cover ? { image: mediaUrl(cover.id) } : {}) });
    return Object.keys(match.search).length ? { ...head, meta: [...head.meta, { name: 'robots', content: 'noindex, follow' }] } : head;
  },
  pendingComponent: LogSkeleton,
  component: GalleryPage,
});

const tab = 'flex min-h-14 items-center gap-3 rounded-pill py-2 pr-5 font-display text-xl font-bold hover:bg-paper aria-[current=page]:bg-paper aria-[current=page]:text-primary sm:text-title';

function GalleryPage() {
  const { entries, categories } = Route.useLoaderData();
  const search = Route.useSearch();
  const { current_page: page, last_page: last, total } = entries.meta;
  return (
    <div className="pb-24">
      <div className="shell pt-8 pb-12 sm:pt-16">
        <h1 className="text-display">Galeri</h1>
        <p className="mt-4 max-w-[52ch] text-lead">Gambar dari catatanku, dari yang terbaru. Pilih satu buat baca ceritanya.</p>
      </div>
      {categories.length > 1 && (
        <div className="scallop [--edge:var(--color-moss)]">
          <nav aria-label="Kategori galeri" className="shell py-5">
            <ul className="-mx-3 flex flex-wrap gap-x-2 sm:gap-x-6">
              <li><Link to="/galeri" activeOptions={{ exact: true }} aria-current={search.kategori ? undefined : 'page'} className={`${tab} pl-5`}>Semua</Link></li>
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link to="/galeri" search={{ kategori: category.slug }} className={`${tab} pl-2`}><CategoryTile category={category} className="size-11 rounded-control" size={24} />{category.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}
      <section id="hasil" aria-label="Gambar" className="shell mt-8 scroll-mt-4 pt-6">
        <div className="mb-6 flex min-h-11 flex-wrap items-center gap-x-6">
          <p role="status" className="text-lg">{total} gambar</p>
          {last > 1 && <Pages to="/galeri" label="Halaman, atas" search={search} page={page} last={last} className="max-sm:-mx-2 sm:ml-auto" />}
        </div>
        {entries.data.length === 0
          ? <p className="border-y-2 border-line py-16 text-lead text-muted">Belum ada gambar di sini.</p>
          : <Gallery entries={entries.data} heading="h2" />}
        {last > 1 && <Pages to="/galeri" label="Halaman, bawah" search={search} page={page} last={last} className="mt-10 justify-center" />}
      </section>
    </div>
  );
}
