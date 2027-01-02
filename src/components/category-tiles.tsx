import { DotsThreeIcon } from '@phosphor-icons/react';
import { Link } from '@tanstack/react-router';
import type { Category } from '~/lib/api';
import { order } from '~/lib/motion';
import { splitTiles } from '~/lib/tracker';
import { CategoryTile } from './category';
import { HoverPopover } from './hover-popover';

interface Total { category: Category; count: number }
const tile = 'group/tile flex w-full flex-col items-center gap-1.5 rounded-control text-center active:translate-y-px';
const Name = ({ name, count }: { name: string; count: number }) => <span className="max-w-full text-sm leading-tight font-bold wrap-anywhere">{name}<span className="block font-semibold text-muted">{count}</span></span>;

/** Paling banyak enam ubin: satu baris di kartu yang lebar, dua baris di HP. Kategori sisanya ada di balik ubin terakhir. */
export function CategoryTiles({ label, totals }: { label: string; totals: Total[] }) {
  const { shown, rest } = splitTiles(totals);
  return (
    <div className="@container mt-5 border-t-2 border-line pt-5">
      <ul aria-label={label} className="grid grid-cols-3 gap-x-2 gap-y-5 @min-[26rem]:grid-cols-6">
        {shown.map(({ category, count }, i) => (
          <li key={category.slug} className="min-w-0 animate-pop-in" style={order(8 + i)}>
            <Link to="/arsip" search={{ kategori: category.slug }} className={tile}>
              <CategoryTile category={category} className="size-13 rounded-image outline-ink group-hover/tile:outline-2" size={30} />
              <Name name={category.name} count={count} />
            </Link>
          </li>
        ))}
        {rest.length > 0 && (
          <li className="min-w-0 animate-pop-in" style={order(8 + shown.length)}>
            <HoverPopover label="Kategori lainnya" width={240} className={tile} trigger={(
              <>
                <span className="grid size-13 shrink-0 place-items-center rounded-image border-2 border-field outline-ink group-hover/tile:outline-2"><DotsThreeIcon aria-hidden size={30} weight="bold" /></span>
                <Name name="Lainnya" count={rest.reduce((sum, { count }) => sum + count, 0)} />
              </>
            )}>
              <ul>
                {rest.map(({ category, count }) => (
                  <li key={category.slug}>
                    <Link to="/arsip" search={{ kategori: category.slug }} className="flex min-h-11 items-center gap-3 rounded-control p-2 hover:bg-moss">
                      <CategoryTile category={category} />
                      <span className="min-w-0 flex-1 font-bold wrap-anywhere">{category.name}</span>
                      <span className="font-semibold text-muted">{count}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </HoverPopover>
          </li>
        )}
      </ul>
    </div>
  );
}
