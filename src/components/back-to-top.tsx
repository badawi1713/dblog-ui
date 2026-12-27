import { ArrowUpIcon } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';

/** Muncul setelah pembaca turun lebih dari satu layar. */
export function BackToTop({ targetId }: { targetId: string }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const update = () => setShown(scrollY > innerHeight);
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);

  function goUp() {
    // Fokus ikut naik. Tanpa ini, Tab berikutnya melompat kembali ke bawah halaman.
    document.getElementById(targetId)?.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  if (!shown) return null;
  return (
    <button type="button" onClick={goUp} aria-label="Kembali ke atas" title="Kembali ke atas"
      className="fixed right-4 bottom-[calc(80px+env(safe-area-inset-bottom))] z-10 grid size-14 place-items-center rounded-image border-4 border-paper bg-sign text-tile-ink outline-ink transition-[opacity,translate] duration-200 ease-out hover:-translate-y-0.5 starting:translate-y-3 starting:opacity-0 active:translate-y-px sm:right-6 sm:bottom-6">
      <ArrowUpIcon aria-hidden size={26} weight="bold" />
    </button>
  );
}
