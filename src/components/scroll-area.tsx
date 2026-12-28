import { type ReactNode, type Ref, useEffect, useImperativeHandle, useRef, useState } from 'react';

const NEAR_EDGE = 4;

/**
 * Kotak gulir setinggi sebagian layar, supaya daftar panjang tidak memanjangkan halaman. Ujung yang masih ada isinya memudar.
 * `id` dipakai router untuk mengembalikan posisi gulirnya saat pengunjung menekan tombol kembali.
 */
export function ScrollArea({ id, label, className = '', ref, children }: { id: string; label: string; className?: string; ref?: Ref<HTMLDivElement>; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ above: false, below: false });
  useImperativeHandle(ref, () => box.current!);
  const measure = () => {
    const { scrollTop, scrollHeight, clientHeight } = box.current!;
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
  const scrolls = more.above || more.below;
  return (
    <div ref={box} data-scroll-restoration-id={id} data-above={more.above || undefined} data-below={more.below || undefined} onScroll={measure}
      {...(scrolls ? { role: 'region', 'aria-label': label, tabIndex: 0 } : {})} className={`scroll-area ${className}`}>
      <div>{children}</div>
    </div>
  );
}
