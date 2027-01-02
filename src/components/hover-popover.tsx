import { type ReactNode, type ToggleEvent, useId, useRef } from 'react';

const EDGE = 8;

/**
 * Panel kecil yang terbuka saat disorot mouse, ditekan, atau lewat keyboard. Memakai popover bawaan browser, jadi Escape dan ketukan di luar menutupnya.
 * `tall` adalah tinggi isinya kalau panjang. Saat ruangnya kurang dari itu, panelnya ditaruh di tepi bawah layar.
 */
export function HoverPopover({ label, trigger, width, tall, className, wrapper = '', onOpen, children }: {
  label: string; trigger: ReactNode; width: number; tall?: number | undefined; className: string; wrapper?: string; onOpen?: () => void; children: ReactNode;
}) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(undefined);
  const hide = () => panel.current?.hidePopover();

  function place(event: ToggleEvent<HTMLDivElement>) {
    // Klik membukanya lebih dulu dari jeda sorotan mouse. Tanpa ini, panel yang langsung ditutup terbuka lagi sendiri.
    window.clearTimeout(timer.current);
    if (event.newState !== 'open') return;
    onOpen?.();
    const from = button.current!.getBoundingClientRect();
    const { style } = event.currentTarget;
    const screen = document.documentElement.clientWidth;
    const below = from.top < window.innerHeight / 2;
    const own = Math.min(width, screen - EDGE * 2);
    style.width = `${own}px`;
    style.left = `${Math.max(EDGE, Math.min(from.left + from.width / 2 - own / 2, screen - own - EDGE))}px`;
    const space = (below ? window.innerHeight - from.bottom : from.top) - EDGE * 2;
    const pinned = tall !== undefined && space < tall;
    style.top = below && !pinned ? `${from.bottom + EDGE}px` : 'auto';
    style.bottom = pinned ? `${EDGE}px` : below ? 'auto' : `${window.innerHeight - from.top + EDGE}px`;
    style.maxHeight = `${pinned ? window.innerHeight - EDGE * 2 : space}px`;
  }

  // Posisinya menempel di layar, jadi ditutup saat halaman digulir supaya tidak terpisah dari tombolnya.
  function followScroll(event: ToggleEvent<HTMLDivElement>) {
    if (event.newState === 'open') window.addEventListener('scroll', hide, { once: true, passive: true });
    else window.removeEventListener('scroll', hide);
  }

  return (
    <div className={wrapper}
      onPointerEnter={(event) => {
        window.clearTimeout(timer.current);
        if (event.pointerType === 'mouse') timer.current = window.setTimeout(() => panel.current?.showPopover(), 120);
      }}
      onPointerLeave={(event) => {
        window.clearTimeout(timer.current);
        // Jeda ini memberi waktu untuk memindahkan mouse dari tombol ke isinya.
        if (event.pointerType === 'mouse') timer.current = window.setTimeout(hide, 200);
      }}>
      <button ref={button} type="button" popoverTarget={id} popoverTargetAction="show" aria-label={label} className={className}>{trigger}</button>
      <div ref={panel} id={id} popover="auto" role="group" aria-label={label} onBeforeToggle={place} onToggle={followScroll} className="day-popover">{children}</div>
    </div>
  );
}
