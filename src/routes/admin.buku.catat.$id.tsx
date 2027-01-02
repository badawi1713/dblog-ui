import { createFileRoute } from '@tanstack/react-router';
import { ReadingInputs } from '~/components/book-fields';
import { ReadingBar } from '~/components/book-progress';
import { Field } from '~/components/form';
import { MissingRecord, RecordDialog, useBackToList } from '~/components/record-dialog';
import { useRecordForm } from '~/components/record-form';
import { StatusField } from '~/components/status-field';
import { recordLoader } from '~/lib/admin-record';
import { type AdminBook, apiFetch, type EntryDetail, type Status } from '~/lib/api';
import { BOOK_CATEGORY } from '~/lib/book';
import { clock, today } from '~/lib/format';

/** Form pendek untuk mencatat bacaan satu buku. Hasilnya catatan biasa, jadi bisa dilanjutkan di editor lengkap. */
export const Route = createFileRoute('/admin/buku/catat/$id')({
  loader: ({ params }) => recordLoader<AdminBook>('/admin/books', params.id),
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: () => null,
  notFoundComponent: () => <MissingRecord list="/admin/buku" />,
  component: function ReadingPage() {
    const book = Route.useLoaderData();
    return book ? <ReadingForm key={book.id} book={book} /> : <MissingRecord list="/admin/buku" />;
  },
});

interface Form { pages_read: string; minutes_read: string; body_md: string; entry_date: string; entry_time: string; status: Status }
const numberOf = (text: string) => (text.trim() ? Number(text) : null);

function ReadingForm({ book }: { book: AdminBook }) {
  const { done } = useBackToList('/admin/buku');
  const record = useRecordForm<Form, EntryDetail>({
    initial: { pages_read: '', minutes_read: '', body_md: '', entry_date: today(), entry_time: clock(), status: 'privat' },
    record: null,
    save: async (form) => (await apiFetch<{ data: EntryDetail }>('/admin/entries', {
      method: 'POST',
      body: JSON.stringify({
        ...form, title: `Baca ${book.title}`, category: BOOK_CATEGORY, book_id: book.id,
        pages_read: numberOf(form.pages_read), minutes_read: numberOf(form.minutes_read), entry_time: form.entry_time || null,
      }),
    })).data,
    onSaved: ({ pages_read }) => done(`Tercatat: ${pages_read} halaman`),
  });
  const { form, set, details } = record;
  const typed = Math.max(0, Math.trunc(Number(form.pages_read)) || 0);
  return (
    <RecordDialog title="Catat bacaan" list="/admin/buku" record={record}>
      <div>
        <p className="mb-3 text-lg font-bold wrap-anywhere">{book.title}</p>
        <ReadingBar read={Math.min(book.pages, book.read + typed)} pages={book.pages} />
      </div>
      <div className="grid gap-x-3 gap-y-6 sm:grid-cols-2">
        <ReadingInputs left={book.pages - book.read} pagesRead={form.pages_read} minutesRead={form.minutes_read} errors={details} onPages={(pages) => set('pages_read', pages)} onMinutes={(minutes) => set('minutes_read', minutes)} />
      </div>
      <Field label="Kesan" hint="Boleh dikosongkan. Foto dan tulisan panjang bisa ditambah nanti dari menu Catatan." errors={details.body_md}>{(props) => <textarea {...props} rows={4} value={form.body_md} onChange={(e) => set('body_md', e.target.value)} className="field" />}</Field>
      <div className="grid grid-cols-2 items-start gap-3">
        <Field label="Tanggal" errors={details.entry_date}>{(props) => <input {...props} type="date" value={form.entry_date} onChange={(e) => set('entry_date', e.target.value)} className="field" />}</Field>
        <Field label="Jam" hint="Boleh dikosongkan." errors={details.entry_time}>{(props) => <input {...props} type="time" value={form.entry_time} onChange={(e) => set('entry_time', e.target.value)} className="field" />}</Field>
      </div>
      <StatusField value={form.status} onChange={(status) => set('status', status)} />
      {details.category && <p role="alert" className="text-danger">Kategori dengan alamat &quot;{BOOK_CATEGORY}&quot; nggak ada. Buat dulu di menu Master.</p>}
    </RecordDialog>
  );
}
