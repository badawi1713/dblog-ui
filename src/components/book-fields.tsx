import { PlusIcon } from '@phosphor-icons/react';
import { type FormEvent, useState } from 'react';
import { type AdminBook, type ApiError, apiFetch, type Cover, type EntryDetail } from '~/lib/api';
import { formatDuration, readElsewhere } from '~/lib/book';
import { ReadingBar } from './book-progress';
import { Dialog, Field } from './form';
import { PictureField, usePicture } from './record-form';

const MAX_PAGES = 10_000;

/** Halaman dan lama membaca untuk satu catatan. `left` adalah sisa halaman bukunya. */
export function ReadingInputs({ left, pagesRead, minutesRead, errors, onPages, onMinutes }: {
  left: number; pagesRead: string; minutesRead: string; errors: Record<string, string[]>; onPages: (pages: string) => void; onMinutes: (minutes: string) => void;
}) {
  const minutes = Number(minutesRead);
  return (
    <>
      <Field label="Halaman yang dibaca" hint={left > 0 ? `Jumlah halaman kali ini saja. Sisanya ${left.toLocaleString('id-ID')} halaman.` : 'Buku ini sudah selesai dibaca.'} errors={errors.pages_read}>
        {(props) => <input {...props} type="number" inputMode="numeric" min={1} max={Math.max(1, left)} value={pagesRead} onChange={(e) => onPages(e.target.value)} className="field" />}
      </Field>
      <Field label="Lama membaca (menit)" hint={Number.isInteger(minutes) && minutes >= 60 ? `Sama dengan ${formatDuration(minutes)}.` : 'Kali ini saja. Boleh dikosongkan.'} errors={errors.minutes_read}>
        {(props) => <input {...props} type="number" inputMode="numeric" min={1} max={1440} value={minutesRead} onChange={(e) => onMinutes(e.target.value)} className="field" />}
      </Field>
    </>
  );
}

/** Buku yang dibaca dan jumlah halamannya hari itu. Progresnya dihitung dari semua catatan buku yang sama. */
export function BookFields({ books, bookId, pagesRead, minutesRead, loaded, errors, onPick, onPages, onMinutes, onAdd }: {
  books: AdminBook[]; bookId: string; pagesRead: string; minutesRead: string; loaded: EntryDetail | null; errors: Record<string, string[]>;
  onPick: (id: string) => void; onPages: (pages: string) => void; onMinutes: (minutes: string) => void; onAdd: () => void;
}) {
  const book = books.find(({ id }) => id === bookId);
  const before = book ? readElsewhere(book, loaded) : 0;
  const today = Math.max(0, Math.trunc(Number(pagesRead)) || 0);
  const left = book ? book.pages - before : 0;
  // Buku yang selesai tetap bisa dipilih, karena catatan lamanya masih bisa diedit.
  const reading = books.filter(({ read, pages }) => read < pages);
  const finished = books.filter(({ read, pages }) => read >= pages);
  const option = ({ id, title }: AdminBook) => <option key={id} value={id}>{title}</option>;
  return (
    <div className="space-y-4 rounded-control border-2 border-line bg-raised p-4">
      <Field label="Buku" errors={errors.book_id}>
        {(props) => (
          <div className="flex gap-2">
            <select {...props} value={bookId} onChange={(e) => onPick(e.target.value)} className="field text-ellipsis">
              <option value="">Tanpa buku</option>
              {reading.map(option)}
              {finished.length > 0 && <optgroup label="Selesai dibaca">{finished.map(option)}</optgroup>}
            </select>
            <button type="button" aria-label="Tambah buku" title="Tambah buku" onClick={onAdd} className="grid size-11 shrink-0 place-items-center rounded-control border-2 border-field hover:bg-moss active:translate-y-px"><PlusIcon aria-hidden size={20} weight="bold" /></button>
          </div>
        )}
      </Field>
      {book && (
        <>
          <ReadingInputs left={left} pagesRead={pagesRead} minutesRead={minutesRead} errors={errors} onPages={onPages} onMinutes={onMinutes} />
          <ReadingBar read={Math.min(book.pages, before + today)} pages={book.pages} />
        </>
      )}
    </div>
  );
}

export interface BookForm { title: string; author: string; pages: string; year: string; synopsis: string; cover: Cover | null }
export const toBookForm = (book: AdminBook | null): BookForm => ({
  title: book?.title ?? '', author: book?.author ?? '', pages: book?.pages.toString() ?? '', year: book?.year?.toString() ?? '', synopsis: book?.synopsis ?? '', cover: book?.cover ?? null,
});
/** Isian kosong menjadi null, supaya API menolaknya alih-alih menganggapnya 0. */
export const bookPayload = ({ pages, year, cover, ...form }: BookForm) => ({ ...form, cover_id: cover?.id ?? null, pages: pages.trim() ? Number(pages) : null, year: year.trim() ? Number(year) : null });

export function BookInputs({ form, set, errors, onPickCover }: { form: BookForm; set: <K extends keyof BookForm>(key: K, value: BookForm[K]) => void; onPickCover: () => void; errors: Record<string, string[]> }) {
  return (
    <>
      <Field label="Judul buku" errors={errors.title}>{(props) => <input {...props} value={form.title} maxLength={150} onChange={(e) => set('title', e.target.value)} className="field font-bold" />}</Field>
      <Field label="Penulis" hint="Boleh dikosongkan." errors={errors.author}>{(props) => <input {...props} value={form.author} maxLength={120} onChange={(e) => set('author', e.target.value)} className="field" />}</Field>
      <div className="grid grid-cols-2 items-start gap-3">
        <Field label="Jumlah halaman" errors={errors.pages}>{(props) => <input {...props} type="number" inputMode="numeric" min={1} max={MAX_PAGES} value={form.pages} onChange={(e) => set('pages', e.target.value)} className="field" />}</Field>
        <Field label="Tahun rilis" hint="Boleh dikosongkan." errors={errors.year}>{(props) => <input {...props} inputMode="numeric" maxLength={4} value={form.year} onChange={(e) => set('year', e.target.value)} className="field" />}</Field>
      </div>
      <Field label="Sinopsis" hint="Boleh dikosongkan. Tampil di catatan buku ini." errors={errors.synopsis}>{(props) => <textarea {...props} rows={5} maxLength={2000} value={form.synopsis} onChange={(e) => set('synopsis', e.target.value)} className="field" />}</Field>
      <PictureField label="Sampul" noun="sampul" small value={form.cover} errors={errors.cover_id} onOpen={onPickCover} onClear={() => set('cover', null)} />
    </>
  );
}

/** Dipasang di luar <form> catatan, karena memuat form sendiri. */
export function BookDialog({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: (book: AdminBook) => void }) {
  return <Dialog open={open} onClose={onClose} title="Buku baru"><NewBook onAdded={onAdded} /></Dialog>;
}

function NewBook({ onAdded }: { onAdded: (book: AdminBook) => void }) {
  const [form, setForm] = useState(() => toBookForm(null));
  const set = <K extends keyof BookForm>(key: K, value: BookForm[K]) => setForm((old) => ({ ...old, [key]: value }));
  const cover = usePicture('Sampul buku', (image) => set('cover', image));
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      onAdded((await apiFetch<{ data: AdminBook }>('/admin/books', { method: 'POST', body: JSON.stringify(bookPayload(form)) })).data);
    } catch (e) {
      setError(e as ApiError);
      setPending(false);
    }
  }
  return (
    <>
      <form onSubmit={submit} noValidate className="mt-3 space-y-5">
        <BookInputs form={form} set={set} errors={error?.details ?? {}} onPickCover={cover.open} />
        {error && <p role="alert" className="text-danger">{error.message}</p>}
        <button disabled={pending} className="button button-primary">{pending ? 'Menyimpan…' : 'Simpan buku'}</button>
      </form>
      {cover.dialog}
    </>
  );
}
