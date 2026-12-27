import { Link } from '@tanstack/react-router';
import type { EntrySummary } from '~/lib/api';
import { CategoryTile } from './category';
import { formatDay, formatNumber, padNumber } from '~/lib/format';

export function EntryMeta({ entry }: { entry: Pick<EntrySummary, 'category' | 'entry_date'> }) {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
      <span className="flex items-center gap-2"><CategoryTile category={entry.category} className="size-7 rounded-control" size={16} />{entry.category.name}</span>
      <time dateTime={entry.entry_date}>{formatDay(entry.entry_date)}</time>
    </p>
  );
}

/** Nomor catatan sebagai angka besar. Ini ciri khas website, jadi bentuknya selalu sama. */
export function EntryNumber({ number, className = '' }: { number: number; className?: string }) {
  return (
    <span className={`figure-number text-primary ${className}`}>
      <span aria-hidden>{padNumber(number)}</span>
      <span className="sr-only">{formatNumber(number)}</span>
    </span>
  );
}

export function EntryList({ entries, heading: Heading = 'h2' }: { entries: EntrySummary[]; heading?: 'h2' | 'h3' }) {
  return (
    <ol className="divide-y-2 divide-line border-y-2 border-line">
      {entries.map((entry) => (
        <li key={entry.id} className="group relative grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 py-6 transition-[background-color] duration-150 hover:bg-moss sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-x-8 sm:py-7">
          <EntryNumber number={entry.number} className="pt-1 text-4xl transition-[translate] duration-200 ease-out group-hover:translate-x-1 sm:text-6xl" />
          <div className="min-w-0">
            <Heading className="text-title leading-tight">
              {/* Lapisan ::after membuat seluruh baris bisa ditekan, dengan satu tautan saja untuk pembaca layar. */}
              <Link to="/catatan/$slug" params={{ slug: entry.slug }} className="after:absolute after:inset-0">{entry.title}</Link>
            </Heading>
            {entry.excerpt && <p className="mt-2 line-clamp-2 max-w-[60ch] text-lg text-muted">{entry.excerpt}</p>}
            <div className="mt-2"><EntryMeta entry={entry} /></div>
          </div>
        </li>
      ))}
    </ol>
  );
}
