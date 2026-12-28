import { type ReactNode, type Ref, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { calm } from '~/lib/calm';

const NEAR_EDGE = 4;
/** Jeda setelah gulir terakhir sebelum halamannya dirapikan. */
const SETTLE_MS = 160;
/** Tinggi menu bawah di HP, ditambah sedikit ruang. */
const BOTTOM_ROOM = 72;

/**
 * Kotak gulir setinggi sebagian layar, supaya daftar panjang tidak memanjangkan halaman. Ujung yang masih ada isinya memudar.
 * `id` dipakai router untuk mengembalikan posisi gulirnya saat pengunjung menekan tombol kembali.
 *
 * `main` untuk kotak yang menjadi isi utama halaman: begitu digulir, halamannya bergeser sampai kotaknya terlihat utuh,
 * dan gulir yang mentok di bawah tidak diteruskan ke halaman. Dari ujung atas tetap diteruskan, supaya bisa kembali ke pencarian.
 */
export function ScrollArea({ id, label, main = false, className = '', ref, children }: { id: string; label: string; main?: boolean; className?: string; ref?: Ref<HTMLDivElement>; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ above: false, below: false });
  useImperativeHandle(ref, () => box.current!);
  const measure = () => {
    // Saat pindah halaman, pengamatnya masih bisa memanggil ini sesaat setelah kotaknya hilang.
    if (!box.current) return;
    const { scrollTop, scrollHeight, clientHeight } = box.current;
    const above = scrollTop > NEAR_EDGE;
    const below = scrollHeight - clientHeight - scrollTop > NEAR_EDGE;
    setMore((old) => (old.above === above && old.below === below ? old : { above, below }));
  };
  useEffect(() => {
    measure();
    // Isinya bisa bertambah tinggi setelah gambarnya dimuat, atau berubah saat catatan ditambah dan dihapus.
    const observer = new ResizeObserver(measure);
    observer.observe(box.current!);
    observer.observe(box.current!.firstElementChild!);
    return () => observer.disconnect();
  }, []);
  // Hanya gulir dari pengunjung yang merapikan halaman, bukan saat router mengembalikan posisi.
  const byHand = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const touched = () => { byHand.current = true; };
  function settle() {
    clearTimeout(timer.current);
    if (!main || !byHand.current) return;
    timer.current = setTimeout(() => {
      byHand.current = false;
      const { top, bottom } = box.current!.getBoundingClientRect();
      if (top >= 0 && bottom <= innerHeight - BOTTOM_ROOM) return;
      box.current!.closest('section')?.scrollIntoView({ block: 'start', behavior: calm() ? 'instant' : 'smooth' });
    }, SETTLE_MS);
  }
  const scrolls = more.above || more.below;
  return (
    <div ref={box} data-scroll-restoration-id={id} data-above={more.above || undefined} data-below={more.below || undefined} onScroll={() => { measure(); settle(); }} onWheel={touched} onTouchMove={touched} onPointerDown={touched}
      {...(scrolls ? { role: 'region', 'aria-label': label, tabIndex: 0 } : {})} className={`scroll-area ${main ? 'data-above:overscroll-y-contain' : ''} ${className}`}>
      <div>{children}</div>
    </div>
  );
}
