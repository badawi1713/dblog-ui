import { Link } from '@tanstack/react-router';
import { type EntrySummary, mediaSrcSet, mediaUrl } from '~/lib/api';

// Satu lebar kolom dibagi 50 baris, jadi tinggi gambar bisa ditulis sebagai jumlah baris tanpa JavaScript.
const ROWS_PER_WIDTH = 50;
const GAP_ROWS = 3;

/** Gambar yang sangat memanjang dipotong, supaya satu gambar tidak memakan seluruh kolom. */
export function rowSpan({ width, height }: { width: number; height: number }) {
  return Math.round(Math.min(1.8, Math.max(0.5, height / width)) * ROWS_PER_WIDTH) + GAP_ROWS;
}

/** Masonry: "dense" menaruh tiap gambar di kolom yang paling pendek, dan urutan bacanya tetap dari kiri ke kanan. */
export function Gallery({ entries, heading: Heading = 'h3' }: { entries: Pick<EntrySummary, 'id' | 'slug' | 'title' | 'cover'>[]; heading?: 'h2' | 'h3' }) {
  return (
    <div className="@container">
      <ul className="masonry">
        {entries.map((entry) => entry.cover && (
          <li key={entry.id} style={{ gridRowEnd: `span ${rowSpan(entry.cover)}` }} className="group relative isolate flex items-end p-2 sm:p-3">
            <img src={mediaUrl(entry.cover.id)} srcSet={mediaSrcSet(entry.cover)} sizes="(min-width: 64rem) 400px, 50vw" alt={entry.cover.alt} width={entry.cover.width} height={entry.cover.height} loading="lazy" style={{ viewTransitionName: `foto-${entry.id}`, viewTransitionClass: 'foto' }}
              className="absolute inset-0 -z-10 size-full rounded-panel border-2 border-line object-cover transition-[scale] duration-300 ease-out group-hover:scale-[1.015] group-hover:border-primary" />
            <Heading className="min-w-0 rounded-control bg-paper px-2.5 pt-1.5 pb-1 text-sm sm:px-3 sm:text-lg">
              <Link to="/catatan/$slug" params={{ slug: entry.slug }} className="after:absolute after:inset-0 group-hover:underline"><span className="line-clamp-1 sm:line-clamp-2">{entry.title}</span></Link>
            </Heading>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Cuplikan untuk beranda: foto persegi berukuran sama, sebaris di laptop dan dua baris di HP. */
export function GalleryStrip({ entries }: { entries: Pick<EntrySummary, 'id' | 'slug' | 'title' | 'cover'>[] }) {
  return (
    <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:gap-x-5 lg:grid-cols-6">
      {entries.map((entry) => entry.cover && (
        <li key={entry.id} className="group relative min-w-0">
          <img src={mediaUrl(entry.cover.id)} srcSet={mediaSrcSet(entry.cover)} sizes="(min-width: 64rem) 200px, 33vw" alt={entry.cover.alt} width={entry.cover.width} height={entry.cover.height} loading="lazy" style={{ viewTransitionName: `foto-${entry.id}`, viewTransitionClass: 'foto' }}
            className="aspect-square w-full rounded-image border-2 border-line object-cover group-hover:border-primary" />
          <h3 className="mt-2 text-sm sm:text-base"><Link to="/catatan/$slug" params={{ slug: entry.slug }} className="after:absolute after:inset-0 group-hover:underline"><span className="line-clamp-1 wrap-anywhere">{entry.title}</span></Link></h3>
        </li>
      ))}
    </ul>
  );
}
