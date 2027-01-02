import { Link } from '@tanstack/react-router';
import { mediaSrcSet, mediaUrl, type ShelfBook } from '~/lib/api';
import { bookPercent } from '~/lib/book';
import { spines } from '~/lib/shelf-image';

/** Buku berdiri di papan kayu. Papannya digambar per buku, dan yang terakhir memanjang sampai ujung, jadi raknya tetap utuh di semua lebar. */
export function BookShelf({ books }: { books: ShelfBook[] }) {
  return (
    <ul aria-label="Buku di rak" className="mt-12 grid grid-cols-2 gap-y-10 overflow-hidden sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
      {books.map((book, index) => (
        <li key={book.id} className="group relative min-w-0">
          <div className="flex aspect-3/4 items-end justify-center px-3 pt-2 sm:px-5">
            {book.cover
              ? <img src={mediaUrl(book.cover.id)} srcSet={mediaSrcSet(book.cover)} sizes="(min-width: 64rem) 220px, 45vw" alt={book.cover.alt} width={book.cover.width} height={book.cover.height} loading="lazy" className="h-auto max-h-full w-auto max-w-full rounded-t-sm object-contain transition-[translate] duration-200 ease-out group-hover:-translate-y-1" />
              : <span aria-hidden className={`flex h-full w-4/5 flex-col rounded-t-sm border-l-8 border-tile-ink/20 p-3 font-display text-lg leading-tight font-bold text-tile-ink transition-[translate] duration-200 ease-out group-hover:-translate-y-1 ${spines[index % spines.length]}`}><span className="line-clamp-5 wrap-anywhere">{book.title}</span></span>}
          </div>
          <div aria-hidden className="relative h-4 bg-wood-frame group-last:after:absolute group-last:after:inset-y-0 group-last:after:left-full group-last:after:w-screen group-last:after:bg-wood-frame" />
          <div className="px-3 pt-3 sm:px-5">
            <h2 className="font-display text-lg leading-tight font-bold"><Link to="/catatan/$slug" params={{ slug: book.slug }} className="after:absolute after:inset-0 group-hover:underline"><span className="line-clamp-3 wrap-anywhere">{book.title}</span></Link></h2>
            {book.author && <p className="mt-1 text-sm text-muted wrap-anywhere">{book.author}</p>}
            <p className="mt-1 text-sm tabular-nums">{book.read_in_year.toLocaleString('id-ID')} halaman, <b>{book.finished ? 'selesai' : `${bookPercent(book.read, book.pages)}%`}</b></p>
          </div>
        </li>
      ))}
    </ul>
  );
}
