import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { Dialog } from '~/components/form';
import { MadingTabs } from '~/components/mading-tabs';
import { AdminSkeleton } from '~/components/skeletons';
import { ApiError, apiFetch, type FeedbackMessage, type Page, query } from '~/lib/api';
import { formatStamp } from '~/lib/format';

const filters = { baru: 'Belum Dibaca', dibaca: 'Sudah Dibaca' } as const;
type Filter = keyof typeof filters;
interface Search { status?: 'dibaca' | undefined; halaman?: number | undefined }

export const Route = createFileRoute('/admin/mading/saran')({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const page = Number(raw.halaman);
    return { ...(raw.status === 'dibaca' ? { status: 'dibaca' } : {}), ...(Number.isInteger(page) && page > 1 && page <= 10_000 ? { halaman: page } : {}) };
  },
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => apiFetch<Page<FeedbackMessage> & { counts: Record<Filter, number> }>(`/admin/feedback${query({ status: deps.status, page: deps.halaman })}`),
  pendingComponent: AdminSkeleton,
  component: AdminFeedback,
});

function AdminFeedback() {
  const { data, meta, counts } = Route.useLoaderData();
  const { status } = Route.useSearch();
  const current: Filter = status ?? 'baru';
  const router = useRouter();
  const [removing, setRemoving] = useState<FeedbackMessage | null>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState('');
  const [failed, setFailed] = useState('');

  async function run(work: () => Promise<unknown>, done: string) {
    setPending(true);
    setNotice('');
    setFailed('');
    try {
      await work();
      setNotice(done);
      await router.invalidate();
    } catch (error) {
      setFailed(error instanceof ApiError ? error.message : 'Belum tersimpan. Coba lagi.');
    } finally {
      setRemoving(null);
      setPending(false);
    }
  }
  const mark = ({ id }: FeedbackMessage, read: boolean) => run(() => apiFetch(`/admin/feedback/${id}`, { method: 'PUT', body: JSON.stringify({ read }) }), read ? 'Dipindah ke Sudah Dibaca.' : 'Dipindah ke Belum Dibaca.');

  return (
    <>
      <h1 className="text-4xl">Mading</h1>
      <div className="mt-5"><MadingTabs /></div>
      <h2 className="mt-8 text-title">Kritik dan Saran</h2>
      <p className="mt-1 max-w-[60ch] text-muted">Pengirimnya anonim, jadi nama dan alamat IP-nya nggak tersimpan.</p>
      <nav aria-label="Status pesan" className="mt-4 border-b-2 border-line">
        <ul className="-mx-3 flex flex-wrap">
          {(Object.keys(filters) as Filter[]).map((key) => <li key={key}><Link to="/admin/mading/saran" search={{ status: key === 'baru' ? undefined : key }} aria-current={key === current ? 'page' : undefined} className="flex min-h-11 items-center gap-1 px-3 text-muted hover:text-ink aria-[current=page]:font-bold aria-[current=page]:text-primary">{filters[key]} <span className="tabular-nums">({counts[key]})</span></Link></li>)}
        </ul>
      </nav>
      <p role="status" className="mt-4 text-muted empty:hidden">{notice}</p>
      {failed && <p role="alert" className="mt-4 text-danger">{failed}</p>}
      {data.length === 0 && <p className="py-12 text-lead text-muted">{current === 'baru' ? 'Nggak ada pesan baru.' : 'Belum ada pesan yang kamu tandai dibaca.'}</p>}
      <ul className="divide-y-2 divide-line">
        {data.map((message) => (
          <li key={message.id} className="py-6">
            <time dateTime={message.created_at} className="text-sm text-muted">{formatStamp(message.created_at)}</time>
            <p className="mt-1 max-w-[65ch] text-lg wrap-anywhere whitespace-pre-wrap">{message.body}</p>
            <div className="mt-3 flex flex-wrap gap-3">
              <button type="button" disabled={pending} className="button button-quiet" onClick={() => mark(message, !message.read_at)}>{message.read_at ? 'Tandai Belum Dibaca' : 'Tandai Sudah Dibaca'}</button>
              <button type="button" disabled={pending} className="button px-3 text-danger hover:bg-raised" onClick={() => setRemoving(message)}>Hapus</button>
            </div>
          </li>
        ))}
      </ul>
      {meta.last_page > 1 && (
        <nav aria-label="Halaman" className="mt-4 flex items-center gap-4">
          {meta.current_page > 1 && <Link to="/admin/mading/saran" search={{ status, halaman: meta.current_page > 2 ? meta.current_page - 1 : undefined }} className="button button-quiet">Sebelumnya</Link>}
          <span>{meta.current_page} dari {meta.last_page}</span>
          {meta.current_page < meta.last_page && <Link to="/admin/mading/saran" search={{ status, halaman: meta.current_page + 1 }} className="button button-quiet">Berikutnya</Link>}
        </nav>
      )}
      <Dialog open={removing !== null} onClose={() => setRemoving(null)} title="Hapus pesan ini?">
        <p className="mt-3 text-muted">Pesannya hilang dari daftar dan nggak bisa dikembalikan dari sini.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="button button-quiet" onClick={() => setRemoving(null)}>Batal</button>
          <button type="button" disabled={pending} className="button border-2 border-danger text-danger hover:bg-raised" onClick={() => run(() => apiFetch(`/admin/feedback/${removing!.id}`, { method: 'DELETE' }), 'Pesannya sudah dihapus.')}>Hapus Pesan</button>
        </div>
      </Dialog>
    </>
  );
}
