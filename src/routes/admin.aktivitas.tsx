import { createFileRoute, Link } from '@tanstack/react-router';
import { Field } from '~/components/form';
import { AdminSkeleton } from '~/components/skeletons';
import { type ActivityType, activityTypes, actorOf, changedFields, headline } from '~/lib/activity';
import { type Activity, apiFetch, type Page, query } from '~/lib/api';
import { formatStamp } from '~/lib/format';

interface Search { jenis?: ActivityType | undefined; oleh?: 'admin' | 'pengunjung' | undefined; halaman?: number | undefined }

export const Route = createFileRoute('/admin/aktivitas')({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const page = Number(raw.halaman);
    return {
      ...(typeof raw.jenis === 'string' && raw.jenis in activityTypes ? { jenis: raw.jenis as ActivityType } : {}),
      ...(raw.oleh === 'admin' || raw.oleh === 'pengunjung' ? { oleh: raw.oleh } : {}),
      ...(Number.isInteger(page) && page > 1 && page <= 10_000 ? { halaman: page } : {}),
    };
  },
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => apiFetch<Page<Activity>>(`/admin/activity${query({ type: deps.jenis, by: deps.oleh, page: deps.halaman })}`),
  pendingComponent: AdminSkeleton,
  component: AdminActivity,
});

const tab = 'flex min-h-11 items-center rounded-control border-2 border-line px-3 hover:border-field aria-[current=page]:border-primary aria-[current=page]:font-bold aria-[current=page]:text-primary';
const actors = [[undefined, 'Semua orang'], ['admin', 'Admin'], ['pengunjung', 'Pengunjung']] as const;

function AdminActivity() {
  const { data, meta } = Route.useLoaderData();
  const { jenis, oleh } = Route.useSearch();
  const navigate = Route.useNavigate();
  const types = [[undefined, 'Semua'], ...Object.entries(activityTypes)] as [ActivityType | undefined, string][];
  return (
    <>
      <h1 className="text-4xl">Aktivitas</h1>
      <p className="mt-2 max-w-[60ch] text-muted">Semua perubahan data dari admin dan Mading, plus riwayat login. IP pengunjung dihapus otomatis setelah 90 hari.</p>
      {/* Sepuluh pilihan makan empat baris di HP, jadi di sana dipakai pemilih bawaan HP. */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:hidden">
        <Pick label="Jenis" value={jenis} options={types} onPick={(key) => navigate({ search: { jenis: key as ActivityType | undefined, oleh } })} />
        <Pick label="Pelaku" value={oleh} options={actors} onPick={(key) => navigate({ search: { jenis, oleh: key as Search['oleh'] } })} />
      </div>
      <nav aria-label="Jenis data" className="mt-6 max-sm:hidden">
        <ul className="flex flex-wrap gap-2">{types.map(([key, label]) => <li key={label}><Link to="/admin/aktivitas" search={{ jenis: key, oleh }} aria-current={key === jenis ? 'page' : undefined} className={tab}>{label}</Link></li>)}</ul>
      </nav>
      <nav aria-label="Pelaku" className="mt-2 max-sm:hidden">
        <ul className="-mx-3 flex flex-wrap">{actors.map(([key, label]) => <li key={label}><Link to="/admin/aktivitas" search={{ jenis, oleh: key }} aria-current={key === oleh ? 'page' : undefined} className="flex min-h-11 items-center px-3 text-muted hover:text-ink aria-[current=page]:font-bold aria-[current=page]:text-primary">{label}</Link></li>)}</ul>
      </nav>
      {data.length === 0 && <p className="mt-4 border-y-2 border-line py-10 text-lg text-muted">Belum ada aktivitas yang cocok.</p>}
      {data.length > 0 && <ol className="mt-4 divide-y-2 divide-line border-y-2 border-line">{data.map((row) => <Row key={row.id} row={row} />)}</ol>}
      {meta.last_page > 1 && (
        <nav aria-label="Halaman" className="mt-6 flex items-center justify-between gap-4">
          {meta.current_page > 1 ? <Link to="/admin/aktivitas" search={{ jenis, oleh, halaman: meta.current_page - 1 }} className="button button-quiet">Lebih baru</Link> : <span />}
          <span className="text-muted">Halaman {meta.current_page} dari {meta.last_page}</span>
          {meta.current_page < meta.last_page ? <Link to="/admin/aktivitas" search={{ jenis, oleh, halaman: meta.current_page + 1 }} className="button button-quiet">Lebih lama</Link> : <span />}
        </nav>
      )}
    </>
  );
}

function Pick({ label, value, options, onPick }: { label: string; value: string | undefined; options: readonly (readonly [string | undefined, string])[]; onPick: (key: string | undefined) => void }) {
  return (
    <Field label={label}>
      {(props) => <select {...props} value={value ?? ''} onChange={(e) => onPick(e.target.value || undefined)} className="field">{options.map(([key, name]) => <option key={name} value={key ?? ''}>{name}</option>)}</select>}
    </Field>
  );
}

function Row({ row }: { row: Activity }) {
  const changes = changedFields(row);
  return (
    <li className="grid gap-x-8 gap-y-1 py-4 md:grid-cols-[minmax(0,1fr)_15rem]">
      <div className="min-w-0">
        <p className="text-lg wrap-anywhere"><span className={row.action === 'deleted' || row.action.endsWith('_failed') ? 'text-danger' : ''}>{headline(row)}</span>{row.subject && <> <strong>{row.subject}</strong></>}</p>
        {changes.length > 0 && (
          <dl className="mt-1 space-y-1">
            {changes.map(({ key, label, values }) => (
              <div key={key} className="flex flex-wrap gap-x-2 wrap-anywhere">
                <dt className="text-muted">{label}</dt>
                <dd className="min-w-0">{values === null ? 'diganti' : values.from === values.to ? `diganti, ${values.to}` : <><span className="text-muted">dari</span> {values.from} <span className="text-muted">jadi</span> {values.to}</>}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <p className="flex flex-wrap gap-x-3 text-sm text-muted md:block md:text-right">
        <time dateTime={row.created_at} className="block">{formatStamp(row.created_at)}</time>
        <span className="block wrap-anywhere">{actorOf(row)}</span>
        {row.ip && <span className="block font-code wrap-anywhere">{row.ip}</span>}
      </p>
    </li>
  );
}
