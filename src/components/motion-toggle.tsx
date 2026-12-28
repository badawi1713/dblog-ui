import { PauseIcon, PlayIcon } from '@phosphor-icons/react';
import { getRouteApi } from '@tanstack/react-router';
import { useState } from 'react';
import { MOTION_COOKIE } from '~/lib/config';

const root = getRouteApi('__root__');

/** Awan dan pohon bergerak terus, jadi pengunjung harus bisa menghentikannya (WCAG 2.2.2). */
export function MotionToggle() {
  const [paused, setPaused] = useState(root.useLoaderData({ select: (config) => config.paused }));
  function toggle() {
    const next = !paused;
    setPaused(next);
    if (next) document.documentElement.dataset.motion = 'jeda';
    else delete document.documentElement.dataset.motion;
    document.cookie = `${MOTION_COOKIE}=${next ? 'jeda' : 'jalan'}; path=/; max-age=31536000; samesite=lax`;
  }
  const label = paused ? 'Jalankan animasi' : 'Jeda animasi';
  const Icon = paused ? PlayIcon : PauseIcon;
  return (
    <button type="button" data-suara-tombol onClick={toggle} aria-label={label} title={label}
      className="grid size-11 place-items-center rounded-control text-muted hover:bg-raised hover:text-ink active:translate-y-px motion-reduce:hidden">
      <Icon aria-hidden size={20} />
    </button>
  );
}
