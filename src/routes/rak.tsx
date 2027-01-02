import { ShareNetworkIcon } from '@phosphor-icons/react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { BackLink } from '~/components/back-link';
import { BookShelf } from '~/components/book-shelf';
import { Dialog } from '~/components/form';
import { ShareImage } from '~/components/share-image';
import { apiFetch, type ShelfYear } from '~/lib/api';
import { formatDuration } from '~/lib/book';
import { pageHead, siteUrlOf, versionOf } from '~/lib/seo';
import { drawShelf, shelfColors } from '~/lib/shelf-image';

interface Search { tahun?: number }

const number = (value: number) => value.toLocaleString('id-ID');
/** Tahun yang tidak ada di rak membuka tahun terbaru, supaya link lama tidak rusak. */
const pick = (years: ShelfYear[], year: number | undefined) => years.find((one) => one.year === year) ?? years[0];

export const Route = createFileRoute('/rak')({
  validateSearch: (raw: Record<string, unknown>): Search => {
    const year = Number(raw.tahun);
    return Number.isInteger(year) && year >= 1000 && year <= 9999 ? { tahun: year } : {};
  },
  loader: async () => ({ years: (await apiFetch<{ data: ShelfYear[] }>('/bookshelf')).data }),
  head: ({ loaderData, matches, match }) => {
    const shelf = pick(loaderData?.years ?? [], match.search.tahun);
    if (!shelf) return pageHead(siteUrlOf(matches), { title: 'Rak Buku', description: 'Buku yang aku baca tiap tahun.', path: '/rak' });
    const { year, books, pages, minutes } = shelf;
    return pageHead(siteUrlOf(matches), {
      title: `Rak Buku ${year}`,
      description: `${number(books.length)} buku dan ${number(pages)} halaman di tahun ${year}${minutes > 0 ? `, ${formatDuration(minutes)} membaca` : ''}.`,
      path: match.search.tahun === year ? `/rak?tahun=${year}` : '/rak',
      image: `/api/v1/bookshelf/${year}/card?v=${versionOf(shelf)}`,
      card: true,
    });
  },
  component: ShelfPage,
});

function ShelfPage() {
  const { years } = Route.useLoaderData();
  const shelf = pick(years, Route.useSearch().tahun);
  const [sharing, setSharing] = useState(false);
  return (
    <div className="shell pt-4 pb-24">
      <BackLink to="/arsip" />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <h1 className="text-display">Rak Buku{shelf && ` ${shelf.year}`}</h1>
        {shelf && <button type="button" className="button button-primary" onClick={() => setSharing(true)}><ShareNetworkIcon aria-hidden size={20} weight="bold" />Bagikan</button>}
      </div>
      {!shelf && <p className="mt-10 border-y-2 border-line py-16 text-lead text-muted">Raknya masih kosong. Bukunya muncul di sini begitu ada catatan baca yang publik.</p>}
      {shelf && (
        <>
          {years.length > 1 && (
            <nav aria-label="Tahun" className="mt-6 flex flex-wrap gap-2">
              {years.map(({ year }) => <Link key={year} to="/rak" search={{ tahun: year }} resetScroll={false} aria-current={year === shelf.year ? 'page' : undefined} className="flex min-h-11 items-center rounded-pill px-5 font-bold tabular-nums hover:bg-moss aria-[current=page]:bg-moss aria-[current=page]:text-primary">{year}</Link>)}
            </nav>
          )}
          <dl className="mt-8 flex flex-wrap gap-x-14 gap-y-6">
            <Fact label="Buku dibaca" value={number(shelf.books.length)} detail={shelf.finished > 0 ? `${number(shelf.finished)} selesai` : undefined} />
            <Fact label="Halaman" value={number(shelf.pages)} />
            {shelf.minutes > 0 && <Fact label="Lama membaca" value={formatDuration(shelf.minutes)} />}
          </dl>
          <BookShelf books={shelf.books} />
          <Dialog open={sharing} onClose={() => setSharing(false)} title="Bagikan Rak Buku">
            {sharing && <ShareImage colors={shelfColors} draw={(canvas, color) => drawShelf(canvas, shelf, color)} drawKey={JSON.stringify(shelf)}
              label={`Gambar rak buku ${shelf.year}: ${number(shelf.books.length)} buku, ${number(shelf.pages)} halaman`}
              fileName={`rak-buku-${shelf.year}.png`} title={`Rak Buku ${shelf.year}`} query={`?tahun=${shelf.year}`} />}
          </Dialog>
        </>
      )}
    </div>
  );
}

const Fact = ({ label, value, detail }: { label: string; value: string; detail?: string | undefined }) => (
  <div>
    <dt>{label}</dt>
    <dd className="font-display text-section leading-tight font-bold tabular-nums">{value}{detail && <span className="block font-sans text-base leading-normal font-normal text-muted">{detail}</span>}</dd>
  </div>
);
