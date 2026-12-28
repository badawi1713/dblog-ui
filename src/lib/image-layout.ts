export const aligns = ['kiri', 'tengah', 'kanan'] as const;
export type Align = (typeof aligns)[number];
export interface ImageLayout { width: number; height: number; /** Persen dari lebar tulisan. Null berarti ukuran aslinya. */ percent: number | null; align: Align }

export const MIN_PERCENT = 10;
/**
 * Ukuran asli, lebar, dan posisi gambar dibawa di ujung alamatnya, misalnya #1600x900-50-tengah.
 * Jadi tulisannya tetap Markdown biasa, dan gambar lama tanpa pengaturan tetap terbaca.
 */
export const LAYOUT = String.raw`#(\d{1,5})x(\d{1,5})(?:-(\d{1,3})-(kiri|tengah|kanan))?`;
const pattern = new RegExp(`${LAYOUT}$`);
export const clampPercent = (percent: number) => Math.min(100, Math.max(MIN_PERCENT, Math.round(percent)));

export function readLayout(src: string): ImageLayout | null {
  const match = pattern.exec(src);
  if (!match) return null;
  return { width: Number(match[1]), height: Number(match[2]), percent: match[3] ? clampPercent(Number(match[3])) : null, align: (match[4] as Align | undefined) ?? 'kiri' };
}
export const writeLayout = (src: string, { width, height, percent, align }: ImageLayout) =>
  `${src.split('#')[0]}#${width}x${height}${percent === null ? '' : `-${clampPercent(percent)}-${align}`}`;

/** Margin yang mendorong gambarnya ke kiri, tengah, atau kanan. */
export const marginOf = (align: Align) => ({ kiri: '0 auto 0 0', tengah: '0 auto', kanan: '0 0 0 auto' })[align];
