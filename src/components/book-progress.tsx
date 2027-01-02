import { type Cover, type EntryBook, mediaSrcSet, mediaUrl } from '~/lib/api';
import { bookPercent, formatDuration } from '~/lib/book';

/** Batang progres satu buku. Angkanya tertulis di bawahnya, jadi batangnya tidak dibacakan. */
export function ReadingBar({ read, pages, minutes = 0 }: { read: number; pages: number; minutes?: number }) {
  return (
    <div>
      <div aria-hidden className="h-3 overflow-hidden rounded-pill bg-line"><div className="h-full rounded-pill bg-primary" style={{ width: `${bookPercent(read, pages)}%` }} /></div>
      <p className="mt-1.5 text-sm text-muted">{read.toLocaleString('id-ID')} dari {pages.toLocaleString('id-ID')} halaman, {read >= pages ? 'selesai' : `${bookPercent(read, pages)}%`}</p>
      {minutes > 0 && <p className="text-sm text-muted">Total membaca {formatDuration(minutes)}</p>}
    </div>
  );
}

export function BookCover({ cover, className }: { cover: Cover; className: string }) {
  return <img src={mediaUrl(cover.id)} srcSet={mediaSrcSet(cover)} sizes="144px" alt={cover.alt} width={cover.width} height={cover.height} loading="lazy" className={`h-auto shrink-0 self-start rounded-control ${className}`} />;
}

export function BookProgress({ book }: { book: EntryBook }) {
  return (
    <>
      <div className="flex gap-4 sm:gap-6">
        {book.cover && <BookCover cover={book.cover} className="w-24 sm:w-36" />}
        <div className="min-w-0 flex-1">
          <p className="font-display text-title leading-tight font-bold wrap-anywhere">{book.title}</p>
          {(book.author || book.year) && <p className="mt-1 text-muted wrap-anywhere">{[book.author, book.year].filter(Boolean).join(', ')}</p>}
          <div className="mt-4"><ReadingBar read={book.read} pages={book.pages} minutes={book.minutes} /></div>
        </div>
      </div>
      {book.synopsis && <p className="mt-5 max-w-[65ch] whitespace-pre-line wrap-anywhere">{book.synopsis}</p>}
    </>
  );
}
