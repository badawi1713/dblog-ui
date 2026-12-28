import { type ReactNode, useLayoutEffect, useRef } from 'react';

/** Tinggi satu baris bantu dan jarak antar catatan, dalam px. Barisnya tidak 1px karena Firefox membatasi 10.000 baris. */
const ROW = 4;
const GAP = 44;

/**
 * Masonry untuk catatan yang tingginya baru diketahui setelah tampil. Tiap catatan mengisi kolom yang paling cepat kosong,
 * dan urutan di HTML tidak berubah, jadi Tab dan pembaca layar tetap dari yang terbaru. Tanpa JavaScript tetap grid biasa.
 */
export function NoteWall({ children }: { children: ReactNode }) {
  const list = useRef<HTMLUListElement>(null);
  // Diulang tiap render, supaya catatan yang baru ditempel ikut diukur sebelum layarnya digambar.
  useLayoutEffect(() => {
    const items = [...list.current!.children] as HTMLElement[];
    const place = (item: HTMLElement) => { item.style.gridRowEnd = `span ${Math.ceil((item.offsetHeight + GAP) / ROW)}`; };
    items.forEach(place);
    list.current!.dataset.packed = '';
    const observer = new ResizeObserver((entries) => entries.forEach(({ target }) => place(target as HTMLElement)));
    for (const item of items) observer.observe(item);
    return () => observer.disconnect();
  });
  return (
    <ul ref={list} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] items-start gap-x-5 gap-y-11 px-4 pt-7 pb-9 data-packed:auto-rows-[4px] data-packed:gap-y-0 data-packed:pb-0 sm:px-6 sm:pt-9 sm:pb-11">
      {children}
    </ul>
  );
}
