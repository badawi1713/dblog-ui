import type { EntryBook } from '~/lib/api';
import { bookPercent } from '~/lib/book';

/** Batang progres satu buku. Angkanya tertulis di bawahnya, jadi batangnya tidak dibacakan. */
export function ReadingBar({ read, pages }: { read: number; pages: number }) {
  return (
    <div>
      <div aria-hidden className="h-3 overflow-hidden rounded-pill bg-line"><div className="h-full rounded-pill bg-primary" style={{ width: `${bookPercent(read, pages)}%` }} /></div>
      <p className="mt-1.5 text-sm text-muted">{read.toLocaleString('id-ID')} dari {pages.toLocaleString('id-ID')} halaman, {read >= pages ? 'selesai' : `${bookPercent(read, pages)}%`}</p>
    </div>
  );
}

export function BookProgress({ book }: { book: EntryBook }) {
  return (
    <>
      <p className="font-display text-title leading-tight font-bold wrap-anywhere">{book.title}</p>
      {book.author && <p className="mt-1 text-muted wrap-anywhere">{book.author}</p>}
      <div className="mt-4"><ReadingBar read={book.read} pages={book.pages} /></div>
    </>
  );
}
