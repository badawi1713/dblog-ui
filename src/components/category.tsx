import { BarbellIcon, CodeIcon, type Icon, LeafIcon, PaintBrushIcon, PawPrintIcon } from '@phosphor-icons/react';
import type { Category } from '~/lib/api';

const look: Record<Category, { Icon: Icon; color: string }> = {
  gym: { Icon: BarbellIcon, color: 'bg-gym' },
  pokemon: { Icon: PawPrintIcon, color: 'bg-pokemon' },
  gambar: { Icon: PaintBrushIcon, color: 'bg-gambar' },
  kode: { Icon: CodeIcon, color: 'bg-kode' },
  harian: { Icon: LeafIcon, color: 'bg-harian' },
};
export const categoryColor = (category: Category) => look[category].color;

export function CategoryIcon({ category, size }: { category: Category; size: number }) {
  const { Icon: Glyph } = look[category];
  return <Glyph aria-hidden size={size} weight="fill" />;
}

/** Ubin ikon seperti aplikasi di ponsel. Warna dan ikonnya selalu sama untuk satu kategori. */
export function CategoryTile({ category, className = 'size-9 rounded-control', size = 20 }: { category: Category; className?: string; size?: number }) {
  return <span className={`grid shrink-0 place-items-center text-tile-ink ${look[category].color} ${className}`}><CategoryIcon category={category} size={size} /></span>;
}
