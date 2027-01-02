import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { Link } from '@tanstack/react-router';
import { pageNumbers } from '~/lib/pages';

/** Tautannya menuju awal daftar, supaya pindah halaman tidak perlu menggulir melewati filter lagi. */
export function Pages({ to: path, label, search, page, last, className }: { to: '/arsip' | '/galeri'; label: string; search: object; page: number; last: number; className: string }) {
  const to = (halaman: number) => ({ to: path, hash: 'hasil', search: { ...search, halaman: halaman > 1 ? halaman : undefined } }) as const;
  const box = 'grid min-h-11 min-w-11 place-items-center rounded-control px-2 font-bold tabular-nums';
  const step = `${box} hover:bg-moss`;
  return (
    <nav aria-label={label} className={`flex items-center gap-1 ${className}`}>
      {page > 1 ? <Link {...to(page - 1)} aria-label="Halaman sebelumnya" className={step}><CaretLeftIcon aria-hidden size={20} weight="bold" /></Link> : <span aria-hidden className={`${box} text-line`}><CaretLeftIcon size={20} weight="bold" /></span>}
      <ol className="flex items-center gap-1">
        {pageNumbers(page, last).map((n, i) => n === null
          ? <li key={`lompat-${i}`} aria-hidden className="w-4 text-center text-muted">…</li>
          : (
            // Di HP cukup halaman pertama, halaman ini, dan terakhir.
            <li key={n} className={n === 1 || n === page || n === last ? '' : 'max-sm:hidden'}>
              {n === page
                ? <span aria-current="page" className={`${box} bg-primary text-on-primary`}><span className="sr-only">Halaman </span>{n}</span>
                : <Link {...to(n)} aria-label={`Halaman ${n}${n === last ? ', terakhir' : n === 1 ? ', pertama' : ''}`} className={step}>{n}</Link>}
            </li>
          ))}
      </ol>
      {page < last ? <Link {...to(page + 1)} aria-label="Halaman berikutnya" className={step}><CaretRightIcon aria-hidden size={20} weight="bold" /></Link> : <span aria-hidden className={`${box} text-line`}><CaretRightIcon size={20} weight="bold" /></span>}
    </nav>
  );
}
