import type { Category } from '~/lib/api';
import { categoryColors, categoryIcons } from '~/lib/category-look';

type Look = Pick<Category, 'icon' | 'color'>;
export const categoryColor = ({ color }: Look) => (categoryColors[color] ?? categoryColors.sand!).className;

export function CategoryIcon({ category, size }: { category: Look; size: number | string }) {
  const { Icon: Glyph } = categoryIcons[category.icon] ?? categoryIcons.leaf!;
  return <Glyph aria-hidden size={size} weight="fill" />;
}

/** Ubin ikon seperti aplikasi di ponsel. Ikon dan warnanya dipilih pemilik di admin. */
export function CategoryTile({ category, className = 'size-9 rounded-control', size = 20 }: { category: Look; className?: string; size?: number | string }) {
  return <span className={`tile grid shrink-0 place-items-center text-tile-ink ${categoryColor(category)} ${className}`}><CategoryIcon category={category} size={size} /></span>;
}
