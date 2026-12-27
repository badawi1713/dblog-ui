import { createFileRoute, Link } from '@tanstack/react-router';
import { AdminSkeleton } from '~/components/skeletons';
import { Stamps } from '~/components/stamps';
import { apiFetch, type EntrySummary, type Page, query, type Status } from '~/lib/api';
import { formatDay, formatNumber, statuses, statusLabel } from '~/lib/format';

interface Search { status?: Status; cari?: string; halaman?: number }

export const Route = createFileRoute('/admin/')({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const search: Search = {};
    const page = Number(raw.halaman);
    if (statuses.includes(raw.status as Status)) search.status = raw.status as Status;
    if ((typeof raw.cari === 'string' || typeof raw.cari === 'number') && String(raw.cari).trim()) search.cari = String(raw.cari).trim().slice(0, 80);
    if (Number.isInteger(page) && page > 1 && page <= 10_000) search.halaman = page;
    return search;
  },
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => apiFetch<Page<EntrySummary>>(`/admin/entries${query({ status: deps.status, search: deps.cari, page: deps.halaman })}`),
  pendingComponent: AdminSkeleton,
  component: AdminList,
});

function AdminList() {
  const { data, meta } = Route.useLoaderData();
  const search = Route.useSearch();
  const filtered = Boolean(search.status || search.cari);
  const tab = 'flex min-h-11 items-center rounded-control border-2 border-line px-3 hover:border-field aria-[current=page]:border-primary aria-[current=page]:font-bold aria-[current=page]:text-primary';
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Catatan</h1>
        <Link to="/admin/catatan/$id" params={{ id: 'baru' }} className="button button-primary"><span>Tulis<span className="max-sm:sr-only"> catatan</span></span></Link>
      </div>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <nav aria-label="Status">
          <ul className="flex flex-wrap gap-2">
            <li><Link to="/admin" search={{ status: undefined }} activeOptions={{ explicitUndefined: true }} className={tab}>Semua</Link></li>
            {statuses.map((status) => <li key={status}><Link to="/admin" search={{ status }} className={tab}>{statusLabel[status]}</Link></li>)}
          </ul>
        </nav>
        <form action="/admin" role="search" className="flex w-full gap-2 sm:w-auto">
          <input key={search.cari} name="cari" type="search" aria-label="Cari catatan" placeholder="Cari catatan" maxLength={80} defaultValue={search.cari} className="field" />
          <button className="button button-quiet">Cari</button>
        </form>
      </div>
      {data.length > 0 ? (
        <ul className="mt-6 divide-y-2 divide-line border-y-2 border-line">
          {data.map((entry) => (
            <li key={entry.id} className="group relative flex flex-wrap items-baseline gap-x-4 py-4">
              <div className="min-w-0 flex-1">
                <Link to="/admin/catatan/$id" params={{ id: entry.id }} className="text-lg font-bold wrap-anywhere underline-offset-4 after:absolute after:inset-0 group-hover:text-primary group-hover:underline">{entry.title}</Link>
                <p className="flex flex-wrap gap-x-3 text-muted">
                  {entry.number !== null && <span className="font-medium text-primary">{formatNumber(entry.number)}</span>}
                  <span>{entry.category.name}</span>
                  <time dateTime={entry.entry_date}>{formatDay(entry.entry_date)}</time>
                </p>
              </div>
              <span className={entry.status === 'publik' ? 'font-bold' : 'text-muted'}>{statusLabel[entry.status]}</span>
              <Stamps record={entry} className="basis-full" />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 border-y-2 border-line py-10 text-lg text-muted">{filtered ? 'Nggak ada catatan yang cocok.' : 'Belum ada catatan. Mulai dari latihan atau gambar hari ini.'}</p>
      )}
      {meta.last_page > 1 && (
        <nav aria-label="Halaman" className="mt-6 flex items-center justify-between gap-4">
          {meta.current_page > 1 ? <Link to="/admin" search={{ ...search, halaman: meta.current_page - 1 }} className="button button-quiet">Lebih baru</Link> : <span />}
          <span className="text-muted">Halaman {meta.current_page} dari {meta.last_page}</span>
          {meta.current_page < meta.last_page ? <Link to="/admin" search={{ ...search, halaman: meta.current_page + 1 }} className="button button-quiet">Lebih lama</Link> : <span />}
        </nav>
      )}
    </>
  );
}
