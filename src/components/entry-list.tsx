import { Link } from '@tanstack/react-router';
import type { EntrySummary } from '~/lib/api';
import { categoryLabel, formatDay, formatNumber } from '~/lib/format';

export function EntryMeta({ entry }: { entry: Pick<EntrySummary, 'number' | 'category' | 'entry_date'> }) {
  return (
    <p className="flex flex-wrap gap-x-3 text-muted">
      <span className="font-medium text-primary">{formatNumber(entry.number)}</span>
      <span>{categoryLabel[entry.category]}</span>
      <time dateTime={entry.entry_date}>{formatDay(entry.entry_date)}</time>
    </p>
  );
}

export function EntryList({ entries, heading: Heading = 'h2' }: { entries: EntrySummary[]; heading?: 'h2' | 'h3' }) {
  return (
    <ol className="divide-y divide-line border-y border-line">
      {entries.map((entry) => (
        <li key={entry.id} className="group relative py-5">
          <EntryMeta entry={entry} />
          <Heading className="mt-1 text-xl font-medium wrap-anywhere">
            {/* Lapisan ::after membuat seluruh baris bisa ditekan, dengan satu tautan saja untuk pembaca layar. */}
            <Link to="/catatan/$slug" params={{ slug: entry.slug }} className="underline-offset-4 after:absolute after:inset-0 group-hover:text-primary group-hover:underline">{entry.title}</Link>
          </Heading>
          {entry.excerpt && <p className="mt-1 line-clamp-2 text-muted">{entry.excerpt}</p>}
        </li>
      ))}
    </ol>
  );
}
