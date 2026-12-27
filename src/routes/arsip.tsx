import { CaretDownIcon } from '@phosphor-icons/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { EntryList } from '~/components/entry-list';
import { apiFetch, type Category, type EntrySummary, type Page, query, type Tag } from '~/lib/api';
import { categories, categoryLabel, formatMonth } from '~/lib/format';
import { pageHead, siteUrlOf } from '~/lib/seo';

interface Search { cari?: string; kategori?: Category; tag?: string; bulan?: string; halaman?: number }

const text = (value: unknown) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim().slice(0, 80) || undefined : undefined);

export const Route = createFileRoute('/arsip')({
  // Nilai yang tidak sah diabaikan, supaya tautan rusak tetap membuka arsip.
  validateSearch: (raw: Record<string, unknown>): Search => {
    const page = Number(raw.halaman);
    const search: Search = {};
    const cari = text(raw.cari); if (cari) search.cari = cari;
    const tag = text(raw.tag); if (tag) search.tag = tag;
    if (categories.includes(raw.kategori as Category)) search.kategori = raw.kategori as Category;
    if (typeof raw.bulan === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(raw.bulan)) search.bulan = raw.bulan;
    if (Number.isInteger(page) && page > 1 && page <= 10_000) search.halaman = page;
    return search;
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [entries, tags, months] = await Promise.all([
      apiFetch<Page<EntrySummary>>(`/entries${query({ search: deps.cari, category: deps.kategori, tag: deps.tag, month: deps.bulan, page: deps.halaman })}`),
      apiFetch<{ data: (Tag & { count: number })[] }>('/tags'),
      apiFetch<{ data: { month: string; count: number }[] }>('/archive-months'),
    ]);
    return { entries, tags: tags.data, months: months.data };
  },
  head: ({ matches, match }) => {
    const head = pageHead(siteUrlOf(matches), { title: 'Arsip', description: 'Semua catatan, bisa dicari dan disaring menurut kategori, tag, dan bulan.', path: '/arsip' });
    // Hasil saringan tidak perlu masuk Google, karena isinya sama dengan arsip utama.
    return Object.keys(match.search).length ? { ...head, meta: [...head.meta, { name: 'robots', content: 'noindex, follow' }] } : head;
  },
  component: Archive,
});

const chip = 'flex min-h-11 items-center rounded-control border border-line px-3 hover:border-field aria-[current=true]:border-primary aria-[current=true]:font-medium aria-[current=true]:text-primary';

function Archive() {
  const { entries, tags, months } = Route.useLoaderData();
  const search = Route.useSearch();
  const filtered = Boolean(search.cari || search.kategori || search.tag || search.bulan);
  const { current_page: page, last_page: last, total } = entries.meta;
  return (
    <div className="shell grid gap-10 pt-6 sm:pt-10 lg:grid-cols-[320px_1fr] lg:gap-16">
      <div className="space-y-8">
        <h1 className="text-4xl font-semibold">Arsip</h1>
        <form action="/arsip" role="search">
          <label htmlFor="cari" className="mb-2 block font-medium">Cari catatan</label>
          <div className="flex gap-2">
            <input key={search.cari} id="cari" name="cari" type="search" maxLength={80} defaultValue={search.cari} className="field" />
            <button className="button button-primary">Cari</button>
          </div>
        </form>
        <nav aria-label="Kategori">
          <h2 className="mb-2 font-medium">Kategori</h2>
          <ul className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const active = search.kategori === category;
              return <li key={category}><Link to="/arsip" search={active ? {} : { kategori: category }} aria-current={active} className={chip}>{categoryLabel[category]}</Link></li>;
            })}
          </ul>
        </nav>
        {(months.length > 0 || tags.length > 0) && (
          <details className="group" open={Boolean(search.tag || search.bulan)}>
            <summary className="flex min-h-11 list-none items-center gap-2 font-medium hover:text-primary [&::-webkit-details-marker]:hidden">
              Saring menurut bulan atau tag
              <CaretDownIcon aria-hidden size={16} className="group-open:rotate-180" />
            </summary>
            <ul aria-label="Bulan" className="mt-2 flex flex-wrap gap-2">
              {months.map(({ month, count }) => <li key={month}><Link to="/arsip" search={{ bulan: month }} aria-current={search.bulan === month} className={chip}>{formatMonth(month)} ({count})</Link></li>)}
            </ul>
            <ul aria-label="Tag" className="mt-4 flex flex-wrap gap-2">
              {tags.map((tag) => <li key={tag.slug}><Link to="/arsip" search={{ tag: tag.slug }} aria-current={search.tag === tag.slug} className={chip}>{tag.name} ({tag.count})</Link></li>)}
            </ul>
          </details>
        )}
      </div>
      <section aria-label="Hasil">
        <div className="mb-4 flex min-h-11 flex-wrap items-center gap-x-4">
          <p role="status">{total} catatan{search.cari ? ` untuk "${search.cari}"` : ''}</p>
          {filtered && <Link to="/arsip" className="link flex min-h-11 items-center">Hapus saringan</Link>}
        </div>
        {entries.data.length > 0 ? <EntryList entries={entries.data} />
          : <p className="border-y border-line py-10 text-lg text-muted">{filtered ? 'Tidak ada yang cocok. Coba kata lain atau hapus saringan.' : 'Belum ada catatan yang diterbitkan.'}</p>}
        {last > 1 && (
          <nav aria-label="Halaman" className="mt-6 flex items-center justify-between gap-4">
            {page > 1 ? <Link to="/arsip" search={{ ...search, halaman: page - 1 }} className="button button-quiet">Lebih baru</Link> : <span />}
            <span className="text-muted">Halaman {page} dari {last}</span>
            {page < last ? <Link to="/arsip" search={{ ...search, halaman: page + 1 }} className="button button-quiet">Lebih lama</Link> : <span />}
          </nav>
        )}
      </section>
    </div>
  );
}
