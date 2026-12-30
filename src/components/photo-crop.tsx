import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react';
import { type Corner, CORNERS, type Crop, moveCrop, RATIOS, type Ratio, resizeCrop, startCrop } from '~/lib/crop';

const choices = ['Asli', ...Object.keys(RATIOS)] as ('Asli' | Ratio)[];
const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const STEP = 0.02;
const place: Record<Corner, string> = {
  'kiri atas': 'top-0 left-0 -translate-1/2 cursor-nwse-resize', 'kanan atas': 'top-0 right-0 translate-x-1/2 -translate-y-1/2 cursor-nesw-resize',
  'kiri bawah': 'bottom-0 left-0 -translate-x-1/2 translate-y-1/2 cursor-nesw-resize', 'kanan bawah': 'right-0 bottom-0 translate-1/2 cursor-nwse-resize',
};

/** Memotong foto sebelum diupload. Bingkainya bisa digeser dengan mouse, jari, atau tombol panah. */
export function PhotoCrop({ src, crop, onChange }: { src: string; crop: Crop | null; onChange: (crop: Crop | null) => void }) {
  const image = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number; crop: Crop; corner: Corner | null } | null>(null);
  const [choice, setChoice] = useState<'Asli' | Ratio>('Asli');
  const photo = () => image.current!.naturalWidth / image.current!.naturalHeight;
  const change = (from: Crop, corner: Corner | null, dx: number, dy: number) =>
    onChange(corner && choice !== 'Asli' ? resizeCrop(from, corner, dx, dy, choice, photo()) : moveCrop(from, dx, dy));

  const handlers = (corner: Corner | null) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      if (!crop || !event.isPrimary || event.button !== 0) return;
      event.stopPropagation();
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { x: event.clientX, y: event.clientY, crop, corner };
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (!drag.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
      const box = image.current!.getBoundingClientRect();
      change(drag.current.crop, drag.current.corner, (event.clientX - drag.current.x) / box.width, (event.clientY - drag.current.y) / box.height);
    },
    onLostPointerCapture: () => { drag.current = null; },
    onKeyDown: (event: KeyboardEvent) => {
      const arrow = arrows[event.key];
      if (!crop || !arrow) return;
      event.preventDefault();
      event.stopPropagation();
      change(crop, corner, arrow[0] * STEP, arrow[1] * STEP);
    },
  });

  return (
    <div>
      <div role="group" aria-label="Rasio crop" className="mb-2 flex flex-wrap gap-1">
        {choices.map((name) => (
          <button key={name} type="button" aria-pressed={choice === name} onClick={() => { setChoice(name); onChange(name === 'Asli' ? null : startCrop(name, photo())); }}
            className="min-h-11 min-w-11 rounded-pill px-3 font-semibold text-muted hover:text-ink aria-pressed:bg-moss aria-pressed:text-ink">{name}</button>
        ))}
      </div>
      {/* Jarak tepinya memberi tempat untuk pegangan sudut, supaya dialognya tidak bisa bergeser ke samping. */}
      <div className="px-3 py-3">
        <div className="relative mx-auto w-fit select-none">
          <img ref={image} src={src} alt="Preview gambar yang dipilih" draggable={false} className="block max-h-[min(20rem,45dvh)] max-w-full bg-raised" />
          {crop && (
            <>
              <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden"><div className="absolute shadow-[0_0_0_100vmax_var(--color-scrim)]" style={boxOf(crop)} /></div>
              <div className="absolute" style={boxOf(crop)}>
                <div tabIndex={0} role="group" aria-label="Bingkai crop, geser dengan tombol panah" {...handlers(null)} className="absolute inset-0 cursor-move touch-none border-2 border-on-band outline-1 outline-tile-ink" />
                {CORNERS.map((corner) => (
                  <button key={corner} type="button" aria-label={`Ubah ukuran dari sudut ${corner}`} {...handlers(corner)} className={`absolute grid size-11 touch-none place-items-center ${place[corner]}`}>
                    <span aria-hidden className="size-4 rounded-full border-2 border-tile-ink bg-on-band" />
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const boxOf = ({ x, y, w, h }: Crop) => ({ left: `${x * 100}%`, top: `${y * 100}%`, width: `${w * 100}%`, height: `${h * 100}%` });
