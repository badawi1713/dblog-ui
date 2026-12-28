import { createFileRoute, Link, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { Dialog, Field } from '~/components/form';
import { MadingTabs } from '~/components/mading-tabs';
import { PokeballIcon } from '~/components/pokeball-icon';
import { PokemonDialog } from '~/components/pokemon-picker';
import { NoteForm } from '~/components/note-form';
import { AdminSkeleton } from '~/components/skeletons';
import { By } from '~/components/stamps';
import { StickyNote } from '~/components/sticky-note';
import { type AdminNote, ApiError, apiFetch, type NoteLog, type NoteStatus, type Page, query } from '~/lib/api';
import { formatStamp } from '~/lib/format';
import { describeNumber, SPRITE_SIZE, spriteUrl } from '~/lib/pokemon';
import { type NoteDraft, noteBody } from '~/lib/mading';
import { MAX_REPLY, visibleLength, withEmoji } from '~/lib/reply';
import { play } from '~/lib/sound';

const filters = { menunggu: 'Menunggu', tampil: 'Tampil', ditolak: 'Ditolak', dihapus: 'Dihapus' } as const;
type Filter = keyof typeof filters;
interface Search { status?: Filter | undefined; halaman?: number | undefined }

export const Route = createFileRoute('/admin/mading/')({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const page = Number(raw.halaman);
    return {
      ...(typeof raw.status === 'string' && raw.status in filters ? { status: raw.status as Filter } : {}),
      ...(Number.isInteger(page) && page > 1 && page <= 10_000 ? { halaman: page } : {}),
    };
  },
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => apiFetch<Page<AdminNote> & { counts: Record<Filter, number> }>(`/admin/board/notes${query({ status: deps.status, page: deps.halaman })}`),
  pendingComponent: AdminSkeleton,
  component: AdminBoard,
});

const empty: Record<Filter, string> = { menunggu: 'Nggak ada yang menunggu review.', tampil: 'Belum ada catatan di papan.', ditolak: 'Nggak ada catatan yang ditolak.', dihapus: 'Belum ada catatan yang dihapus.' };

function AdminBoard() {
  const { data, meta, counts } = Route.useLoaderData();
  const { status = 'menunggu' } = Route.useSearch();
  const router = useRouter();
  const [writing, setWriting] = useState(false);
  async function create(draft: NoteDraft, photo: File | null) {
    await apiFetch('/admin/board/notes', { method: 'POST', body: noteBody(draft, photo), signal: AbortSignal.timeout(120_000) });
    void play('tempel');
    setWriting(false);
    await router.navigate({ to: '/admin/mading', search: { status: 'tampil' } });
    await router.invalidate();
  }
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">Mading</h1>
        <button type="button" className="button button-primary" onClick={() => setWriting(true)}>Tempel Catatan</button>
      </div>
      <div className="mt-5"><MadingTabs /></div>
      <nav aria-label="Status catatan" className="mt-6 border-b-2 border-line">
        <ul className="grid grid-cols-4 sm:-mx-3 sm:flex">
          {(Object.keys(filters) as Filter[]).map((key) => <li key={key}><Link to="/admin/mading" search={{ status: key === 'menunggu' ? undefined : key }} aria-current={key === status ? 'page' : undefined} className="flex min-h-13 items-center justify-center gap-x-1 text-muted max-sm:flex-col max-sm:text-sm hover:text-ink aria-[current=page]:font-bold aria-[current=page]:text-primary sm:min-h-11 sm:px-3">{filters[key]} <span className="tabular-nums">({counts[key]})</span></Link></li>)}
        </ul>
      </nav>
      {data.length === 0 && <p className="py-12 text-lead text-muted">{empty[status]}</p>}
      <ul className="divide-y-2 divide-line">
        {data.map((note) => <li key={`${note.id}-${note.updated_at}-${note.status}`} className="grid items-start gap-x-10 gap-y-6 py-8 md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]"><StickyNote note={note} index={2} /><Review note={note} /></li>)}
      </ul>
      {meta.last_page > 1 && (
        <nav aria-label="Halaman" className="mt-4 flex items-center gap-4">
          {meta.current_page > 1 && <Link to="/admin/mading" search={{ status, halaman: meta.current_page > 2 ? meta.current_page - 1 : undefined }} className="button button-quiet">Sebelumnya</Link>}
          <span>{meta.current_page} dari {meta.last_page}</span>
          {meta.current_page < meta.last_page && <Link to="/admin/mading" search={{ status, halaman: meta.current_page + 1 }} className="button button-quiet">Berikutnya</Link>}
        </nav>
      )}
      <Dialog open={writing} onClose={() => setWriting(false)} title="Tempel Catatan">
        <NoteForm hint="Catatanmu langsung tampil, tanpa review dan tanpa batas harian." submitLabel="Tempel" onSave={create} onCancel={() => setWriting(false)} />
      </Dialog>
    </>
  );
}

const quick = ['👍', '❤️', '😂', '🙏', '🎉', '🔥', '🥹', '👋'];

function Review({ note }: { note: AdminNote }) {
  const router = useRouter();
  const [reply, setReply] = useState(note.reply);
  const [answer, setAnswer] = useState(note.reply_pokemon);
  const [catching, setCatching] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);
  const [asking, setAsking] = useState(false);

  async function run(work: () => Promise<unknown>, done: string) {
    setPending(true);
    setError(null);
    setNotice('');
    try {
      await work();
      setNotice(done);
      setAsking(false);
      await router.invalidate();
    } catch (e) {
      setAsking(false);
      setError(e instanceof ApiError ? e : new ApiError(0, 'Belum tersimpan. Coba lagi.'));
    } finally {
      setPending(false);
    }
  }
  const review = (status: NoteStatus, done: string) => run(() => apiFetch(`/admin/board/notes/${note.id}/review`, { method: 'PUT', body: JSON.stringify({ status, ...(status === 'ditolak' ? { reply: '' } : { reply, reply_pokemon: answer?.number ?? null }), updated_at: note.updated_at }) }), done);
  const gone = note.deleted_at !== null;
  return (
    <div className="min-w-0 space-y-4">
      <p>Alamat IP: <span className="font-code">{note.by_admin ? 'ditulis dari admin' : note.ip ?? 'sudah dihapus (lewat 90 hari)'}</span>{note.deleted_at && <span className="block text-muted">Dihapus {formatStamp(note.deleted_at)}</span>}</p>
      {note.reviewed_at && <p className="text-sm text-muted">Direview <time dateTime={note.reviewed_at}>{formatStamp(note.reviewed_at)}</time><By who={note.reviewed_by} /></p>}
      {!gone && (
        <>
          <div>
            <Field label="Balasan" hint={`Teks atau emoji, ${visibleLength(reply)} dari ${MAX_REPLY} karakter. Boleh dikosongkan.`} errors={error?.details.reply}>{(props) => <input {...props} value={reply} onChange={(e) => setReply(e.target.value)} maxLength={300} className="field max-w-64 text-lg" />}</Field>
            <div className="-mx-1 mt-2 flex flex-wrap">{quick.map((emoji) => <button key={emoji} type="button" aria-label={`Tambah ${emoji}`} className="size-11 rounded-control text-2xl hover:bg-moss" onClick={() => setReply(withEmoji(reply, emoji))}>{emoji}</button>)}
              <button type="button" aria-label="Balas pakai Pokémon" title="Balas pakai Pokémon" className="grid size-11 place-items-center rounded-control text-tile-coral hover:bg-moss" onClick={() => setCatching(true)}><PokeballIcon aria-hidden size={26} /></button>
            </div>
            {answer && <div className="mt-2 flex items-center gap-3"><img src={spriteUrl(answer.number)} alt="" width={SPRITE_SIZE} height={SPRITE_SIZE} className="size-20 [image-rendering:pixelated]" /><span className="font-bold">{answer.name}</span><button type="button" className="button button-quiet" onClick={() => setAnswer(null)}>Lepas</button></div>}
            {error?.details.reply_pokemon && <p role="alert" className="mt-1.5 text-danger">{error.details.reply_pokemon.join(' ')}</p>}
            <PokemonDialog open={catching} title="Balas pakai Pokémon" submitLabel="Pakai" onClose={() => setCatching(false)} onPicked={({ number, name }) => setAnswer({ number, name })} />
          </div>
          <div className="flex flex-wrap gap-3">
            {note.status === 'tampil'
              ? <><button type="button" disabled={pending} className="button button-primary" onClick={() => review('tampil', 'Balasan tersimpan.')}>Simpan Balasan</button><button type="button" disabled={pending} className="button button-quiet" onClick={() => review('ditolak', 'Diturunkan dari papan.')}>Turunkan</button></>
              : <button type="button" disabled={pending} className="button button-primary" onClick={() => review('tampil', 'Sudah tampil.')}>Tampilkan</button>}
            {note.status === 'menunggu' && <button type="button" disabled={pending} className="button button-quiet" onClick={() => review('ditolak', 'Ditolak.')}>Tolak</button>}
            <button type="button" disabled={pending} className="button px-3 text-danger hover:bg-raised" onClick={() => setAsking(true)}>Hapus</button>
          </div>
        </>
      )}
      <p role="status" className="text-muted">{notice}</p>
      {error && !error.details.reply && !error.details.reply_pokemon && <p role="alert" className="text-danger">{error.status === 409 ? 'Penulisnya baru mengganti isi catatan ini. Muat ulang halamannya, lalu baca lagi.' : error.message}</p>}
      <History id={note.id} />
      <Dialog open={asking} onClose={() => setAsking(false)} title="Hapus catatan ini?">
        <p className="mt-3 text-muted">Catatannya hilang dari papan dan pindah ke tab Dihapus.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="button button-quiet" onClick={() => setAsking(false)}>Batal</button>
          <button type="button" disabled={pending} className="button border-2 border-danger text-danger hover:bg-raised" onClick={() => run(async () => { await apiFetch(`/admin/board/notes/${note.id}`, { method: 'DELETE' }); void play('hapus'); }, 'Dihapus.')}>Hapus Catatan</button>
        </div>
      </Dialog>
    </div>
  );
}

const actions = { created: 'Ditulis', updated: 'Diedit', reviewed: 'Direview', deleted: 'Dihapus' };

/** Baru diambil saat dibuka, supaya daftar panjang tidak memanggil API untuk tiap catatan. */
function History({ id }: { id: string }) {
  const [rows, setRows] = useState<NoteLog[] | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => apiFetch<{ data: NoteLog[] }>(`/admin/board/notes/${id}/history`).then(({ data }) => { setRows(data); setFailed(false); }, () => setFailed(true));
  return (
    <details onToggle={(event) => { if (event.currentTarget.open) void load(); }}>
      <summary className="flex min-h-11 w-fit items-center font-bold hover:text-primary">Riwayat dan alamat IP</summary>
      {failed && <p role="alert" className="text-danger">Riwayatnya belum bisa dibuka. Coba lagi.</p>}
      {!rows && !failed && <p className="text-muted">Sebentar...</p>}
      {rows && (
        <ol className="divide-y-2 divide-line border-y-2 border-line">
          {rows.map((row) => (
            <li key={row.id} className="py-3">
              <p><span className="font-bold">{actions[row.action]}</span> oleh {row.actor ?? 'pengunjung'}, {formatStamp(row.created_at)}</p>
              <p className="font-code text-sm text-muted wrap-anywhere">{row.ip ?? 'IP sudah dihapus'}</p>
              {row.action === 'reviewed' ? <p>{filters[row.new_values?.status ?? 'menunggu']} {row.new_values?.reply}{row.new_values?.reply_pokemon && ` (Pokémon ${describeNumber(row.new_values.reply_pokemon)})`}</p> : <p className="wrap-anywhere whitespace-pre-wrap">{row.new_values?.body ?? row.old_values?.body}{(row.new_values ?? row.old_values)?.image && ' (bergambar)'}{(row.new_values ?? row.old_values)?.pokemon && ` (Pokémon ${describeNumber((row.new_values ?? row.old_values)!.pokemon!)})`}</p>}
            </li>
          ))}
        </ol>
      )}
    </details>
  );
}
