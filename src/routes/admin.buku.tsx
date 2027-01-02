import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { BookCover, ReadingBar } from '~/components/book-progress';
import { ListNotice } from '~/components/record-dialog';
import { AdminSkeleton } from '~/components/skeletons';
import { Stamps } from '~/components/stamps';
import { type AdminBook, apiFetch } from '~/lib/api';

export const Route = createFileRoute('/admin/buku')({
  loader: async () => (await apiFetch<{ data: AdminBook[] }>('/admin/books')).data,
  pendingComponent: AdminSkeleton,
  component: function AdminBooks() {
    const books = Route.useLoaderData();
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl">Buku</h1>
          <Link to="/admin/buku/$id" params={{ id: 'baru' }} resetScroll={false} className="button button-primary"><span>Tambah<span className="max-sm:sr-only"> buku</span></span></Link>
        </div>
        {books.length === 0 && <p className="mt-6 text-lg text-muted">Belum ada buku. Tambah satu, lalu pilih di catatan berkategori Buku.</p>}
        {books.length > 0 && (
          <ul className="mt-6 divide-y-2 divide-line border-y-2 border-line">
            {books.map((book) => (
              <li key={book.id} className="group relative grid items-center gap-x-8 gap-y-3 py-4 sm:grid-cols-[minmax(0,1fr)_16rem]">
                <div className="flex min-w-0 gap-4">
                  {book.cover && <BookCover cover={book.cover} className="w-14" />}
                  <div className="min-w-0">
                  <Link to="/admin/buku/$id" params={{ id: book.id }} resetScroll={false} className="text-lg font-bold wrap-anywhere after:absolute after:inset-0 group-hover:text-primary group-hover:underline">{book.title}</Link>
                  <p className="text-muted wrap-anywhere">{[book.author, book.year, `${book.entry_count} catatan`].filter(Boolean).join(', ')}</p>
                  <Stamps record={book} />
                  </div>
                </div>
                <div>
                  <ReadingBar read={book.read} pages={book.pages} minutes={book.minutes} />
                  {book.read < book.pages && <Link to="/admin/buku/catat/$id" params={{ id: book.id }} resetScroll={false} aria-label={`Catat bacaan ${book.title}`} className="button button-quiet relative z-1 mt-3 px-4">Catat bacaan</Link>}
                </div>
              </li>
            ))}
          </ul>
        )}
        <Outlet />
        <ListNotice />
      </>
    );
  },
});
