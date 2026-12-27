import { useBlocker, useRouter } from '@tanstack/react-router';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ApiError, apiFetch, type Category, type Cover, type EntryDetail, mediaUrl, type Status } from '~/lib/api';
import { categories, categoryLabel, formatNumber, statuses, statusLabel, today } from '~/lib/format';
import { renderMarkdown } from '~/lib/markdown';
import { Dialog, Field } from './form';
import { ImageDialog } from './image-dialog';

const KEEP_ALIVE_MS = 5 * 60_000;
const statusHint: Record<Status, string> = {
  draft: 'Belum selesai, hanya kamu yang melihat.',
  privat: 'Selesai, hanya kamu yang melihat.',
  publik: 'Semua orang dan mesin pencari bisa melihat.',
};

interface Form {
  title: string; excerpt: string; body_md: string; category: Category; status: Status;
  entry_date: string; tags: string; cover: Cover | null;
}

const toForm = (entry: EntryDetail | null): Form => ({
  title: entry?.title ?? '',
  excerpt: entry?.excerpt ?? '',
  body_md: entry?.body_md ?? '',
  category: entry?.category ?? 'harian',
  status: entry?.status ?? 'privat',
  entry_date: entry?.entry_date ?? today(),
  tags: entry?.tags.map((tag) => tag.name).join(', ') ?? '',
  cover: entry?.cover ?? null,
});

const toPayload = ({ cover, tags, ...form }: Form) => ({
  ...form,
  tags: tags.split(',').map((tag) => tag.trim()).filter(Boolean),
  cover_id: cover?.id ?? null,
});

export function EntryEditor({ entry, justCreated }: { entry: EntryDetail | null; justCreated: boolean }) {
  const router = useRouter();
  const [form, setForm] = useState(() => toForm(entry));
  const [saved, setSaved] = useState(entry);
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(justCreated ? 'Tersimpan.' : '');
  const [preview, setPreview] = useState(false);
  const [image, setImage] = useState<'cover' | 'body' | null>(null);
  const [deleting, setDeleting] = useState(false);
  const body = useRef<HTMLTextAreaElement>(null);
  const cursor = useRef<number | null>(null);
  const baseline = useRef(JSON.stringify(form));
  const typed = useRef(false);

  const isDirty = () => JSON.stringify(form) !== baseline.current;
  const leaving = useBlocker({
    shouldBlockFn: ({ current, next }) => current.pathname !== next.pathname && isDirty(),
    enableBeforeUnload: isDirty,
    withResolver: true,
  });

  // Sesi habis setelah 30 menit tanpa permintaan. Selama masih mengetik, sesinya diperpanjang.
  useEffect(() => {
    const timer = setInterval(() => {
      if (typed.current) apiFetch('/auth/me').catch(() => undefined);
      typed.current = false;
    }, KEEP_ALIVE_MS);
    return () => clearInterval(timer);
  }, []);

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    typed.current = true;
    setNotice('');
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const sent = JSON.stringify(form);
    try {
      const { data } = await apiFetch<{ data: EntryDetail }>(saved ? `/admin/entries/${saved.id}` : '/admin/entries', {
        method: saved ? 'PATCH' : 'POST',
        body: JSON.stringify({ ...toPayload(form), ...(saved ? { updated_at: saved.updated_at } : {}) }),
      });
      baseline.current = sent;
      setSaved(data);
      setNotice('Tersimpan.');
      if (!saved) await router.navigate({ to: '/admin/catatan/$id', params: { id: data.id }, search: { tersimpan: true }, replace: true, ignoreBlocker: true });
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setPending(false);
    }
  }

  async function remove() {
    setPending(true);
    try {
      await apiFetch(`/admin/entries/${saved!.id}`, { method: 'DELETE' });
      await router.navigate({ to: '/admin', ignoreBlocker: true });
    } catch (e) {
      setError(e as ApiError);
      setDeleting(false);
      setPending(false);
    }
  }

  function insertImage(uploaded: Cover) {
    if (image === 'cover') return set('cover', uploaded);
    const at = cursor.current ?? form.body_md.length;
    // Kurung siku di keterangan akan memutus sintaks gambar Markdown.
    const alt = uploaded.alt.replace(/[[\]\\]/g, '');
    const text = `\n\n![${alt}](${mediaUrl(uploaded.id)}#${uploaded.width}x${uploaded.height})\n\n`;
    set('body_md', form.body_md.slice(0, at) + text + form.body_md.slice(at));
  }

  const details = error?.details ?? {};
  return (
    <>
      <form onSubmit={save} noValidate className="grid gap-x-12 gap-y-8 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <h1 className="text-3xl font-semibold">{saved ? `Edit ${formatNumber(saved.number)}` : 'Catatan baru'}</h1>
          <Field label="Judul" errors={details.title}>
            {(props) => <input {...props} value={form.title} maxLength={200} onChange={(e) => set('title', e.target.value)} className="field text-xl font-medium" />}
          </Field>
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div role="group" aria-label="Tampilan isi" className="flex gap-2">
                {[false, true].map((value) => (
                  <button key={String(value)} type="button" aria-pressed={preview === value} onClick={() => setPreview(value)}
                    className="min-h-11 rounded-control border border-transparent px-3 text-muted hover:text-ink aria-pressed:border-primary aria-pressed:font-medium aria-pressed:text-primary">{value ? 'Pratinjau' : 'Tulis'}</button>
                ))}
              </div>
              {!preview && <button type="button" onClick={() => { cursor.current = body.current?.selectionStart ?? null; setImage('body'); }} className="button button-quiet">Sisipkan gambar</button>}
            </div>
            {preview ? (
              <div className="prose min-h-96 rounded-control border border-line p-5" dangerouslySetInnerHTML={{ __html: renderMarkdown(form.body_md) || '<p>Belum ada isi.</p>' }} />
            ) : (
              <Field label="Isi" hint="Ditulis dengan Markdown: ## judul, **tebal**, - daftar." errors={details.body_md}>
                {(props) => <textarea {...props} ref={body} value={form.body_md} onChange={(e) => set('body_md', e.target.value)} rows={18} className="field field-sizing-content min-h-96 resize-y font-serif text-lg leading-relaxed" />}
              </Field>
            )}
          </div>
        </div>
        <div className="space-y-6 lg:pt-[60px]">
          <fieldset>
            <legend className="mb-1.5 font-medium">Siapa yang bisa melihat</legend>
            {statuses.map((status) => (
              <label key={status} className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
                <input type="radio" name="status" value={status} checked={form.status === status} onChange={() => set('status', status)} className="mt-1 size-4 accent-primary" />
                <span><span className="font-medium">{statusLabel[status]}</span><span className="block text-sm text-muted">{statusHint[status]}</span></span>
              </label>
            ))}
          </fieldset>
          <Field label="Kategori" errors={details.category}>
            {(props) => (
              <select {...props} value={form.category} onChange={(e) => set('category', e.target.value as Category)} className="field">
                {categories.map((category) => <option key={category} value={category}>{categoryLabel[category]}</option>)}
              </select>
            )}
          </Field>
          <Field label="Tanggal" errors={details.entry_date}>
            {(props) => <input {...props} type="date" value={form.entry_date} onChange={(e) => set('entry_date', e.target.value)} className="field" />}
          </Field>
          <Field label="Tag" hint="Pisahkan dengan koma, paling banyak 10." errors={Object.entries(details).filter(([key]) => key.startsWith('tags')).flatMap(([, value]) => value)}>
            {(props) => <input {...props} value={form.tags} onChange={(e) => set('tags', e.target.value)} className="field" />}
          </Field>
          <Field label="Cuplikan" hint="Tampil di daftar dan hasil pencarian Google." errors={details.excerpt}>
            {(props) => <textarea {...props} rows={3} maxLength={300} value={form.excerpt} onChange={(e) => set('excerpt', e.target.value)} className="field" />}
          </Field>
          <div>
            <p className="mb-1.5 font-medium">Gambar sampul</p>
            {form.cover && <img src={mediaUrl(form.cover.id)} alt={form.cover.alt} width={form.cover.width} height={form.cover.height} className="mb-3 h-auto w-full rounded-image" />}
            <div className="flex flex-wrap gap-3">
              <button type="button" className="button button-quiet" onClick={() => setImage('cover')}>{form.cover ? 'Ganti sampul' : 'Pilih sampul'}</button>
              {form.cover && <button type="button" className="button button-quiet" onClick={() => set('cover', null)}>Lepas sampul</button>}
            </div>
            {details.cover_id && <p className="mt-1.5 text-danger">{details.cover_id.join(' ')}</p>}
          </div>
        </div>
        <div className="sticky bottom-0 flex flex-wrap items-center gap-x-2 gap-y-3 border-t border-line bg-paper sm:gap-x-3 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] lg:col-span-2">
          <button disabled={pending} className="button button-primary">{pending ? 'Menyimpan...' : 'Simpan'}</button>
          {saved?.status === 'publik' && <a href={`/catatan/${saved.slug}`} target="_blank" rel="noopener" className="button button-quiet">Buka di website</a>}
          {saved && <button type="button" onClick={() => setDeleting(true)} className="button px-3 text-danger hover:bg-raised">Hapus</button>}
          <p role="status" className="text-muted">{notice}</p>
          {error && <p role="alert" className="basis-full text-danger"><SaveError error={error} /></p>}
        </div>
      </form>
      <ImageDialog open={image !== null} title={image === 'cover' ? 'Gambar sampul' : 'Sisipkan gambar'} onClose={() => setImage(null)} onUploaded={insertImage} />
      <Dialog open={deleting} onClose={() => setDeleting(false)} title="Hapus catatan ini?">
        <p className="mt-3 text-muted">"{saved?.title}" akan hilang dari website dan dari daftar admin.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="button button-quiet" onClick={() => setDeleting(false)}>Batal</button>
          <button type="button" disabled={pending} className="button border border-danger text-danger hover:bg-raised" onClick={remove}>Hapus catatan</button>
        </div>
      </Dialog>
      <Dialog open={leaving.status === 'blocked'} onClose={() => leaving.reset?.()} title="Perubahan belum disimpan">
        <p className="mt-3 text-muted">Kalau keluar sekarang, tulisan terakhirmu hilang.</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="button button-quiet" onClick={() => leaving.proceed?.()}>Keluar tanpa menyimpan</button>
          <button type="button" className="button button-primary" onClick={() => leaving.reset?.()}>Lanjut menulis</button>
        </div>
      </Dialog>
    </>
  );
}

function SaveError({ error }: { error: ApiError }) {
  if (error.status === 401) {
    return <>Sesimu habis, tetapi tulisanmu masih ada di sini. <a href="/admin/masuk" target="_blank" rel="noopener" className="link">Masuk lagi di tab baru</a>, lalu simpan ulang.</>;
  }
  if (error.status === 409) return <>Catatan ini sudah diubah dari tab atau perangkat lain. Salin tulisanmu, muat ulang halaman, lalu gabungkan.</>;
  return <>{error.message}</>;
}
