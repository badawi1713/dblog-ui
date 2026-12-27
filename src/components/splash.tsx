import { useEffect } from 'react';
import { SPLASH_COOKIE } from '~/lib/config';
import { site } from '~/lib/site';
import { Scenery, Stars } from './scenery';

/** Sama dengan jeda splash-open di styles.css. */
const OPENING = 2700;

/** Memajukan semua gerakan ke saat layarnya mulai terbuka, jadi papan nama dan kalender tetap muncul setelahnya. */
function skip() {
  for (const animation of document.getAnimations()) {
    if (animation.effect?.getComputedTiming().endTime !== Infinity && Number(animation.currentTime) < OPENING) animation.currentTime = OPENING;
  }
}

/**
 * Layar pembuka: batang kayunya tergambar, tunasnya tumbuh, lalu layarnya terbuka dari tengah.
 * Seluruh geraknya CSS dan berakhir tersembunyi, jadi halaman tetap terbuka walau JavaScript gagal dimuat.
 * Isi halaman sudah ada di belakangnya. Muncul sekali sampai browser ditutup, dan dilewati kalau pengunjung mengurangi gerak.
 */
export function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    document.cookie = `${SPLASH_COOKIE}=1; path=/; samesite=lax`;
    window.addEventListener('keydown', skip, { once: true });
    return () => window.removeEventListener('keydown', skip);
  }, []);
  return (
    <div aria-hidden className="splash" onPointerDown={skip} onAnimationEnd={(event) => { if (event.animationName === 'splash-leave') onDone(); }}>
      <Stars className="inset-x-0 top-0 h-3/5" />
      <Scenery className="absolute inset-x-0 bottom-0 h-36 sm:h-[max(13rem,11.5vw)]" />
      <div className="relative grid justify-items-center gap-2 pb-24">
        <svg viewBox="0 0 32 32" className="size-40 overflow-visible sm:size-52">
          <path pathLength={1} className="splash-line fill-log-bark stroke-log-bark [--at:0ms]" d="M1.5 17v8.5C1.5 28.7 8 31.2 16 31.2s14.5-2.5 14.5-5.7V17z" />
          <path className="splash-fade fill-log-band [--at:420ms]" d="M1.5 20.3C1.5 23.5 8 26 16 26s14.5-2.5 14.5-5.7v2.3c0 3.2-6.5 5.7-14.5 5.7S1.5 25.8 1.5 22.6z" />
          <ellipse pathLength={1} className="splash-line fill-log-face stroke-log-ring [--at:160ms]" cx="16" cy="17" rx="14.5" ry="5.8" />
          <ellipse pathLength={1} className="splash-draw stroke-log-ring [--at:380ms]" cx="16" cy="17.2" rx="8.2" ry="3" strokeWidth="1.7" />
          <path pathLength={1} className="splash-draw stroke-sprout-stem [--at:560ms]" d="M16 17V8.5" strokeWidth="2.6" strokeLinecap="round" />
          <path className="splash-leaf origin-[16px_12.5px] fill-sprout-dark [--at:740ms]" d="M16 12.5C8.5 13 5 9 4.5 3.2 11.5 2.6 16 5.8 16 12.5z" />
          <path className="splash-leaf origin-[16px_10.3px] fill-sprout-light [--at:820ms]" d="M16 10.3C16 4 20 .8 27.5.8c.3 6.2-4 10.2-11.5 9.5z" />
        </svg>
        <p className="splash-rise font-display text-display leading-none font-bold [--at:900ms]">{site.name}</p>
      </div>
    </div>
  );
}
