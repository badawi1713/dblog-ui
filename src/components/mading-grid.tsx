import { type ReactNode, useLayoutEffect, useRef } from 'react';

/** Tinggi satu baris bantu dan jarak antar widget, dalam px. */
const ROW = 4;
const GAP = 40;

/**
 * Masonry dua kolom yang lebarnya berbeda. Papan selalu di kiri dan kalender di kanan, lalu tiap widget masuk ke kolom yang ujung bawahnya jadi paling pendek.
 * Sebelum diukur, semua widget ada di kanan, karena papan biasanya jauh lebih tinggi. Jadi susunannya jarang bergeser setelah tampil.
 * Di HP isinya satu kolom sesuai urutan di HTML.
 */
export function MadingGrid({ children }: { children: ReactNode }) {
  const grid = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const root = grid.current!;
    const items = [...root.children] as HTMLElement[];
    const wide = window.matchMedia('(min-width: 64rem)');
    function pack() {
      if (!wide.matches) {
        delete root.dataset.packed;
        for (const item of items) item.style.gridArea = '';
        return;
      }
      root.dataset.packed = '';
      const ends = [0, 0];
      items.forEach((item, index) => {
        // Tingginya berbeda di tiap kolom, jadi diukur di keduanya.
        const spans = [0, 1].map((column) => {
          item.style.gridArea = `1 / ${column + 1} / auto / auto`;
          return Math.ceil((item.offsetHeight + GAP) / ROW);
        });
        const column = index < 2 ? index : ends[0]! + spans[0]! < ends[1]! + spans[1]! ? 0 : 1;
        item.style.gridArea = `${ends[column]! + 1} / ${column + 1} / span ${spans[column]} / auto`;
        ends[column]! += spans[column]!;
      });
    }
    pack();
    // Tinggi papan dan kalender bisa berubah, misalnya setelah gambarnya dimuat atau bulannya diganti.
    const observer = new ResizeObserver(pack);
    for (const item of items) observer.observe(item);
    wide.addEventListener('change', pack);
    return () => { observer.disconnect(); wide.removeEventListener('change', pack); };
  });
  return (
    <div ref={grid} className="mt-6 grid items-start gap-x-12 gap-y-10 lg:mt-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)] lg:grid-rows-[repeat(4,auto)_1fr] lg:*:col-start-2 lg:*:first:col-start-1 lg:*:first:row-span-5 lg:*:first:row-start-1 lg:data-packed:auto-rows-[4px] lg:data-packed:grid-rows-none lg:data-packed:gap-y-0">
      {children}
    </div>
  );
}
