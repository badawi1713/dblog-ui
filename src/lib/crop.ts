/** Bingkai crop dalam pecahan 0 sampai 1 dari ukuran foto, jadi sama di layar mana pun. */
export interface Crop { x: number; y: number; w: number; h: number }
export type Corner = 'kiri atas' | 'kanan atas' | 'kiri bawah' | 'kanan bawah';
export const CORNERS: Corner[] = ['kiri atas', 'kanan atas', 'kiri bawah', 'kanan bawah'];
/** null berarti bebas. */
export const RATIOS = { Bebas: null, '1:1': 1, '4:3': 4 / 3, '3:4': 3 / 4, '16:9': 16 / 9 } as const;
export type Ratio = keyof typeof RATIOS;

const SMALLEST = 0.15;
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** Tinggi bingkai untuk tiap satuan lebarnya. `photo` adalah lebar dibagi tinggi foto. */
const slope = (ratio: Ratio, photo: number) => { const value = RATIOS[ratio]; return value === null ? null : photo / value; };

/** Bingkai terbesar yang muat, di tengah foto. */
export function startCrop(ratio: Ratio, photo: number): Crop {
  const k = slope(ratio, photo);
  const w = k === null ? 0.8 : Math.min(1, 1 / k);
  const h = k === null ? 0.8 : w * k;
  return { x: (1 - w) / 2, y: (1 - h) / 2, w, h };
}

export const moveCrop = (crop: Crop, dx: number, dy: number): Crop => ({ ...crop, x: clamp(crop.x + dx, 0, 1 - crop.w), y: clamp(crop.y + dy, 0, 1 - crop.h) });

/** Menarik satu sudut. Sudut di seberangnya tetap di tempat. */
export function resizeCrop(crop: Crop, corner: Corner, dx: number, dy: number, ratio: Ratio, photo: number): Crop {
  const right = corner.startsWith('kanan');
  const below = corner.endsWith('bawah');
  const roomX = right ? 1 - crop.x : crop.x + crop.w;
  const roomY = below ? 1 - crop.y : crop.y + crop.h;
  let w = crop.w + (right ? dx : -dx);
  let h = crop.h + (below ? dy : -dy);
  const k = slope(ratio, photo);
  if (k === null) {
    w = clamp(w, SMALLEST, roomX);
    h = clamp(h, SMALLEST, roomY);
  } else {
    // Mengikuti arah yang ditarik lebih jauh.
    const wanted = Math.abs(w - crop.w) >= Math.abs(h / k - crop.w) ? w : h / k;
    w = clamp(wanted, Math.max(SMALLEST, SMALLEST / k), Math.min(roomX, roomY / k));
    h = w * k;
  }
  return { x: right ? crop.x : crop.x + crop.w - w, y: below ? crop.y : crop.y + crop.h - h, w, h };
}
