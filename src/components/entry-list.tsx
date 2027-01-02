import { BookOpenIcon, ClockIcon, FireIcon, GraduationCapIcon } from '@phosphor-icons/react';
import { Link } from '@tanstack/react-router';
import { type EntrySummary, mediaSrcSet, mediaUrl } from '~/lib/api';
import { categoryColor, CategoryIcon, CategoryTile } from './category';
import { formatDuration } from '~/lib/book';
import { formatMoment, formatNumber, padNumber } from '~/lib/format';

export function EntryMeta({ entry }: { entry: Pick<EntrySummary, 'category' | 'entry_date' | 'entry_time' | 'calories' | 'pages_read' | 'minutes_read' | 'minutes_studied'> }) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
      <span className="flex items-center gap-2"><CategoryTile category={entry.category} className="size-7 rounded-control" size={16} />{entry.category.name}</span>
      <time dateTime={entry.entry_time ? `${entry.entry_date}T${entry.entry_time}` : entry.entry_date}>{formatMoment(entry.entry_date, entry.entry_time)}</time>
      {entry.calories && <span className="flex items-center gap-1.5"><FireIcon aria-hidden size={20} weight="fill" className="shrink-0 text-flame" />sekitar {entry.calories.toLocaleString('id-ID')} kkal</span>}
      {entry.pages_read && <span className="flex items-center gap-1.5"><BookOpenIcon aria-hidden size={20} weight="fill" className="shrink-0" />{entry.pages_read.toLocaleString('id-ID')} halaman</span>}
      {entry.minutes_read && <span className="flex items-center gap-1.5"><ClockIcon aria-hidden size={20} weight="fill" className="shrink-0" /><span className="sr-only">Lama membaca </span>{formatDuration(entry.minutes_read)}</span>}
      {entry.minutes_studied && <span className="flex items-center gap-1.5"><GraduationCapIcon aria-hidden size={20} weight="fill" className="shrink-0" /><span className="sr-only">Lama belajar </span>{formatDuration(entry.minutes_studied)}</span>}
    </p>
  );
}

/** Nomor catatan sebagai angka besar, urut dari tanggal terlama. Ini ciri khas website, jadi bentuknya selalu sama. */
export function EntryNumber({ number, className = '' }: { number: number | null; className?: string }) {
  return (
    <span className={`figure-number text-primary ${className}`}>
      <span aria-hidden>{number !== null && padNumber(number)}</span>
      <span className="sr-only">{formatNumber(number)}</span>
    </span>
  );
}

/** Cetakan kecil dari foto di halaman catatan. Catatan tanpa foto memakai ikon kategorinya. Judul di sebelahnya sudah menjelaskan, jadi tidak dibacakan. */
function EntryPrint({ entry: { cover, category } }: { entry: EntrySummary }) {
  return (
    <span aria-hidden className={`polaroid-mini col-start-1 row-start-2 mt-4 w-16 self-start group-odd:rotate-2 group-even:-rotate-2 group-hover:rotate-0 sm:col-start-3 sm:row-start-1 sm:mt-0 sm:justify-self-end ${cover ? 'sm:w-36' : 'sm:w-28'}`}>
      {cover
        ? <img src={mediaUrl(cover.id)} srcSet={mediaSrcSet(cover)} sizes="(min-width: 40rem) 128px, 56px" alt="" width={cover.width} height={cover.height} loading="lazy" className="aspect-square w-full object-cover" />
        : <span className={`grid aspect-square w-full place-items-center text-tile-ink ${categoryColor(category)}`}><CategoryIcon category={category} size="45%" /></span>}
    </span>
  );
}

export function EntryList({ entries, heading: Heading = 'h2' }: { entries: EntrySummary[]; heading?: 'h2' | 'h3' }) {
  return (
    <ol className="divide-y-2 divide-line border-y-2 border-line">
      {entries.map((entry) => (
        <li key={entry.id} className="group relative grid grid-cols-[4.5rem_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-4 py-6 transition-[background-color] duration-150 hover:bg-moss sm:grid-cols-[8rem_minmax(0,1fr)_auto] sm:grid-rows-1 sm:gap-x-8 sm:px-5 sm:py-7">
          <EntryNumber number={entry.number} className="pt-1 text-4xl transition-[translate] duration-200 ease-out group-hover:translate-x-1 sm:text-6xl" />
          <div className="col-start-2 row-span-2 row-start-1 min-w-0 sm:row-span-1">
            <Heading className="text-title leading-tight">
              {/* Lapisan ::after membuat seluruh baris bisa ditekan, dengan satu tautan saja untuk pembaca layar. */}
              <Link to="/catatan/$slug" params={{ slug: entry.slug }} className="after:absolute after:inset-0">{entry.title}</Link>
            </Heading>
            {entry.excerpt && <p className="mt-2 line-clamp-2 max-w-[60ch] text-lg text-muted">{entry.excerpt}</p>}
            {entry.preview && <p className={`mt-2 max-w-[60ch] text-muted ${entry.excerpt ? 'line-clamp-2' : 'line-clamp-3 text-lg'}`}>{entry.preview}</p>}
            <div className="mt-2"><EntryMeta entry={entry} /></div>
          </div>
          <EntryPrint entry={entry} />
        </li>
      ))}
    </ol>
  );
}
