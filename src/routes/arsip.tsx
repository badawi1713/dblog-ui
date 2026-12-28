import { CaretDownIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { LogSkeleton } from '~/components/skeletons';
import { CategoryTile } from '~/components/category';
import { EntryList } from '~/components/entry-list';
import { ScrollArea } from '~/components/scroll-area';
import { apiFetch, type Category, type EntrySummary, type Page, query, type Tag } from '~/lib/api';
import { formatMonth } from '~/lib/format';
import { pageNumbers } from '~/lib/pages';
import { pageHead, siteUrlOf } from '~/lib/seo';

interface Search { cari?: string; kategori?: string; tag?: string; bulan?: string; halaman?: number }

const text = (value: unknown) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim().slice(0, 80) || undefined : undefined);

export const Route = createFileRoute('/arsip')({
  // Nilai yang tidak sah diabaikan, supaya tautan rusak tetap membuka arsip.
  validateSearch: (raw: Record<string, unknown>): Search => {
    const page = Number(raw.halaman);
    const search: Search = {};
    const cari = text(raw.cari); if (cari) search.cari = cari;
    const tag = text(raw.tag); if (tag) search.tag = tag;
    const kategori = text(raw.kategori); if (kategori) search.kategori = kategori;
    if (typeof raw.bulan === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(raw.bulan)) search.bulan = raw.bulan;
    if (Number.isInteger(page) && page > 1 && page <= 10_000) search.halaman = page;
    return search;
  },
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [entries, categories, tags, months] = await Promise.all([
      apiFetch<Page<EntrySummary>>(`/entries${query({ search: deps.cari, category: deps.kategori, tag: deps.tag, month: deps.bulan, page: deps.halaman })}`),
      apiFetch<{ data: Category[] }>('/categories'),
      apiFetch<{ data: (Tag & { count: number })[] }>('/tags'),
      apiFetch<{ data: { month: string; count: number }[] }>('/archive-months'),
    ]);
    return { entries, categories: categories.data, tags: tags.data, months: months.data };
  },
  head: ({ matches, match }) => {
    const head = pageHead(siteUrlOf(matches), { title: 'Log', description: 'Semua catatanku. Bisa dicari, atau difilter per kategori, tag, dan bulan.', path: '/arsip' });
    // Hasil filter tidak perlu masuk Google, karena isinya sama dengan arsip utama.
    return Object.keys(match.search).length ? { ...head, meta: [...head.meta, { name: 'robots', content: 'noindex, follow' }] } : head;
  },
  pendingComponent: LogSkeleton,
  component: Archive,
});

const chip = 'flex min-h-11 items-center rounded-control border-2 border-line bg-paper px-3 hover:border-field hover:bg-moss aria-[current=page]:border-primary aria-[current=page]:font-bold aria-[current=page]:text-primary';

/** Catatan berurutan per bulan. Hasil pencarian diurutkan menurut kecocokan, jadi tidak dikelompokkan. */
function groupByMonth(entries: EntrySummary[], searching: boolean): { month: string | null; entries: EntrySummary[] }[] {
  if (searching) return [{ month: null, entries }];
  const groups = new Map<string, EntrySummary[]>();
  for (const entry of entries) {
    const month = entry.entry_date.slice(0, 7);
    groups.set(month, [...(groups.get(month) ?? []), entry]);
  }
  return [...groups].map(([month, own]) => ({ month, entries: own }));
}

function Archive() {
  const { entries, categories, tags, months } = Route.useLoaderData();
  const search = Route.useSearch();
  const filtered = Boolean(search.cari || search.kategori || search.tag || search.bulan);
  const { current_page: page, last_page: last, total } = entries.meta;
  return (
    <div className="pb-24">
      <div className="shell grid items-end gap-x-16 gap-y-10 pt-8 pb-12 sm:pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <h1 className="text-display">Log</h1>
        <form action="/arsip" role="search">
          <label htmlFor="cari" className="mb-2 block font-bold">Cari catatan</label>
          <div className="flex gap-3">
            <input key={search.cari} id="cari" name="cari" type="search" maxLength={80} defaultValue={search.cari} className="field h-13" />
            <button className="button button-primary h-13">Cari</button>
          </div>
        </form>
      </div>
      <div className="scallop [--edge:var(--color-moss)]">
        <div className="shell py-5">
          <nav aria-label="Kategori">
            <ul className="-mx-3 flex flex-wrap gap-x-2 sm:gap-x-6">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link to="/arsip" search={{ kategori: category.slug }} className="flex min-h-14 items-center gap-3 rounded-pill py-2 pr-5 pl-2 font-display text-xl font-bold hover:bg-paper aria-[current=page]:bg-paper aria-[current=page]:text-primary sm:text-title"><CategoryTile category={category} className="size-11 rounded-control" size={24} />{category.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          {(months.length > 0 || tags.length > 0) && (
            <details className="group mt-2" open={Boolean(search.tag || search.bulan)}>
              <summary className="flex min-h-11 w-fit list-none items-center gap-2 font-bold hover:text-primary [&::-webkit-details-marker]:hidden">
                Filter bulan atau tag
                <CaretDownIcon aria-hidden size={16} className="transition-[rotate] duration-200 ease-out group-open:rotate-180" />
              </summary>
              <ul aria-label="Bulan" className="mt-3 flex flex-wrap gap-2">
                {months.map(({ month, count }) => <li key={month}><Link to="/arsip" search={{ bulan: month }} className={chip}>{formatMonth(month)} ({count})</Link></li>)}
              </ul>
              <ul aria-label="Tag" className="mt-4 mb-2 flex flex-wrap gap-2">
                {tags.map((tag) => <li key={tag.slug}><Link to="/arsip" search={{ tag: tag.slug }} className={chip}>{tag.name} ({tag.count})</Link></li>)}
              </ul>
            </details>
          )}
        </div>
      </div>
      <section id="hasil" aria-label="Hasil" className="shell mt-8 scroll-mt-4 pt-6">
        <div className="flex min-h-11 flex-wrap items-center gap-x-6">
          <p role="status" className="text-lg">{total} catatan{search.cari ? ` untuk "${search.cari}"` : ''}</p>
          {filtered && <Link to="/arsip" className="link flex min-h-11 items-center">Hapus filter</Link>}
          {search.kategori === 'gym' && total > 0 && <Link to="/gym" className="link flex min-h-11 items-center">Lihat progres gym</Link>}
          {last > 1 && <Pages label="Halaman, atas" search={search} page={page} last={last} className="max-sm:-mx-2 sm:ml-auto" />}
        </div>
        {entries.data.length === 0 && <p className="mt-6 border-y-2 border-line py-16 text-lead text-muted">{search.cari ? 'Nggak ketemu. Coba kata lain, atau hapus filternya.' : filtered ? 'Belum ada catatan di sini.' : 'Belum ada catatan. Nanti mampir lagi, ya.'}</p>}
        {entries.data.length > 0 && (
          // Kuncinya berganti bersama filter dan halaman, jadi daftar baru selalu mulai dari atas.
          <ScrollArea key={JSON.stringify(search)} id="daftar-log" label="Daftar catatan" main className="-mx-2 mt-6 px-2">
            {groupByMonth(entries.data, Boolean(search.cari)).map(({ month, entries: own }) => (
              <div key={month} className={month ? 'grid gap-x-16 gap-y-6 not-first:mt-14 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]' : ''}>
                {month && <h2 className="self-start text-section lg:sticky lg:top-8">{formatMonth(month)}</h2>}
                <EntryList entries={own} heading={month ? 'h3' : 'h2'} />
              </div>
            ))}
          </ScrollArea>
        )}
        {last > 1 && <Pages label="Halaman, bawah" search={search} page={page} last={last} className="mt-6 justify-center" />}
      </section>
    </div>
  );
}

/** Tautannya menuju awal daftar, supaya pindah halaman tidak perlu menggulir melewati filter lagi. */
function Pages({ label, search, page, last, className }: { label: string; search: Search; page: number; last: number; className: string }) {
  const to = (halaman: number) => ({ to: '/arsip', hash: 'hasil', search: { ...search, halaman: halaman > 1 ? halaman : undefined } }) as const;
  const box = 'grid min-h-11 min-w-11 place-items-center rounded-control px-2 font-bold tabular-nums';
  const step = `${box} hover:bg-moss`;
  return (
    <nav aria-label={label} className={`flex items-center gap-1 ${className}`}>
      {page > 1 ? <Link {...to(page - 1)} aria-label="Halaman sebelumnya" className={step}><CaretLeftIcon aria-hidden size={20} weight="bold" /></Link> : <span aria-hidden className={`${box} text-line`}><CaretLeftIcon size={20} weight="bold" /></span>}
      <ol className="flex items-center gap-1">
        {pageNumbers(page, last).map((n, i) => n === null
          ? <li key={`lompat-${i}`} aria-hidden className="w-4 text-center text-muted">…</li>
          : (
            // Di HP cukup halaman pertama, halaman ini, dan terakhir.
            <li key={n} className={n === 1 || n === page || n === last ? '' : 'max-sm:hidden'}>
              {n === page
                ? <span aria-current="page" className={`${box} bg-primary text-on-primary`}><span className="sr-only">Halaman </span>{n}</span>
                : <Link {...to(n)} aria-label={`Halaman ${n}${n === last ? ', terakhir' : n === 1 ? ', pertama' : ''}`} className={step}>{n}</Link>}
            </li>
          ))}
      </ol>
      {page < last ? <Link {...to(page + 1)} aria-label="Halaman berikutnya" className={step}><CaretRightIcon aria-hidden size={20} weight="bold" /></Link> : <span aria-hidden className={`${box} text-line`}><CaretRightIcon size={20} weight="bold" /></span>}
    </nav>
  );
}
