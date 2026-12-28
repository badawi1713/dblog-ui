import { Link } from '@tanstack/react-router';
import type { Recap } from '~/lib/api';
import { formatDay, formatMonth } from '~/lib/format';
import type { RecapMonth } from '~/lib/recap';
import { categoryColor, CategoryTile } from './category';

/** Setahun dalam dua belas kotak kecil. Kotak harinya hanya gambaran, jadi yang dibacakan adalah nama bulan dan jumlah harinya. */
export function YearCalendar({ months, categories }: { months: RecapMonth[]; categories: Recap['categories'] }) {
  const bySlug = new Map(categories.map((category) => [category.slug, category]));
  return (
    <div className="panel p-5 sm:p-8">
      <ol className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 sm:gap-x-8 lg:grid-cols-4 xl:grid-cols-6">
        {months.map(({ month, tracked, weeks }) => {
          const name = formatMonth(month).split(' ')[0];
          return (
            <li key={month}>
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-2">
                <h3 className="text-lg">{tracked > 0 ? <Link to="/arsip" search={{ bulan: month }} className="flex min-h-11 items-end underline-offset-4 hover:text-primary hover:underline">{name}</Link> : <span className="flex min-h-11 items-end text-muted">{name}</span>}</h3>
                <p className="text-sm text-muted tabular-nums">{tracked > 0 ? `${tracked} hari` : 'kosong'}</p>
              </div>
              <div aria-hidden className="grid grid-cols-7 gap-0.75">
                {weeks.flat().map((day, i) => {
                  const own = day?.category ? bySlug.get(day.category) : undefined;
                  return <span key={day?.date ?? `kosong-${i}`} title={day && own ? `${formatDay(day.date)}, ${own.name}` : undefined} className={`aspect-square rounded-[4px] ${own ? categoryColor(own) : day ? 'bg-paper' : ''}`} />;
                })}
              </div>
            </li>
          );
        })}
      </ol>
      <ul aria-label="Jumlah catatan per kategori" className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-t-2 border-line pt-6">
        {categories.map((category) => <li key={category.slug} className="flex items-center gap-2.5"><CategoryTile category={category} className="size-9 rounded-control" size={20} /><span className="font-bold">{category.name}</span><span className="text-muted tabular-nums">{category.count}</span></li>)}
      </ul>
      {categories.length > 1 && <p className="mt-4 max-w-[65ch] text-sm text-muted">Hari dengan beberapa kategori memakai warna yang paling jarang muncul.</p>}
    </div>
  );
}
