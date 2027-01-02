import { createFileRoute } from '@tanstack/react-router';
import { type BookForm, BookInputs, bookPayload, toBookForm } from '~/components/book-fields';
import { ReadingBar } from '~/components/book-progress';
import { MissingRecord, RecordDialog, useBackToList } from '~/components/record-dialog';
import { usePicture, useRecordForm } from '~/components/record-form';
import { recordLoader } from '~/lib/admin-record';
import { type AdminBook, apiFetch } from '~/lib/api';

export const Route = createFileRoute('/admin/buku/$id')({
  loader: ({ params }) => recordLoader<AdminBook>('/admin/books', params.id),
  staleTime: Infinity,
  gcTime: 0,
  pendingComponent: () => null,
  notFoundComponent: () => <MissingRecord list="/admin/buku" />,
  component: function BookPage() {
    const book = Route.useLoaderData();
    return <BookEditor key={book?.id ?? 'baru'} book={book} />;
  },
});

function BookEditor({ book }: { book: AdminBook | null }) {
  const { done } = useBackToList('/admin/buku');
  const record = useRecordForm<BookForm, AdminBook>({
    initial: toBookForm(book),
    record: book,
    save: async (form, saved) => (await apiFetch<{ data: AdminBook }>(saved ? `/admin/books/${saved.id}` : '/admin/books', {
      method: saved ? 'PUT' : 'POST',
      body: JSON.stringify({ ...bookPayload(form), ...(saved ? { updated_at: saved.updated_at } : {}) }),
    })).data,
    onSaved: ({ title }) => done(`Tersimpan: ${title}`),
    remove: async ({ id, title }) => {
      await apiFetch(`/admin/books/${id}`, { method: 'DELETE' });
      await done(`Dihapus: ${title}`);
    },
  });
  const { form, set, saved, details } = record;
  const cover = usePicture('Sampul buku', (image) => set('cover', image));
  return (
    <>
      <RecordDialog title={saved ? 'Edit buku' : 'Buku baru'} list="/admin/buku" record={record} deleting={{ button: 'Hapus buku', title: 'Hapus buku ini?', text: `"${saved?.title}" akan hilang dari daftar. Buku yang masih dipakai catatan nggak bisa dihapus.` }}>
        <BookInputs form={form} set={set} errors={details} onPickCover={cover.open} />
        {saved && <ReadingBar read={saved.read} pages={saved.pages} minutes={saved.minutes} />}
      </RecordDialog>
      {cover.dialog}
    </>
  );
}
