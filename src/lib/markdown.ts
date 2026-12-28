import MarkdownIt from 'markdown-it';
import { mediaSrcSet } from './api';
import { LAYOUT, marginOf, readLayout } from './image-layout';
import { photoColumns } from './photo-columns';

// html: false membuat semua tag HTML di catatan tampil sebagai teks, jadi script tidak pernah berjalan.
const md = new MarkdownIt({ html: false, linkify: true, typographer: false });

/** Alamat yang boleh menjadi tautan: http, https, mailto, dan halaman di website ini. */
export const isSafeLink = (url: string) => /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(url.trim());
md.validateLink = isSafeLink;

/** Hanya gambar dari website sendiri. Ukuran dibawa di ujung alamat, misalnya #1600x900, supaya halaman tidak bergeser. */
export const OWN_IMAGE = new RegExp(`^/api/v1/media/[0-9a-f-]{36}(?:${LAYOUT})?$`);

/** Sprite Pokémon yang disisipkan dari editor. Tidak ikut dikumpulkan ke kisi foto. */
export const POKEMON_IMAGE = new RegExp(String.raw`^/api/v1/pokedex/\d{1,5}/sprite${LAYOUT}$`);
const placed = (src: string) => {
  const layout = readLayout(src);
  return layout && layout.percent !== null ? `display:block;width:${layout.percent}%;height:auto;margin:${marginOf(layout.align)}` : '';
};

md.renderer.rules.image = (tokens, index) => {
  const token = tokens[index]!;
  const src = String(token.attrGet('src') ?? '');
  const alt = md.utils.escapeHtml(token.content);
  const style = placed(src);
  if (POKEMON_IMAGE.test(src)) return `<img src="${src.split('#')[0]}" alt="${alt}" title="${alt}" width="96" height="96"${style && ` style="${style}"`} loading="lazy" decoding="async">`;
  const match = OWN_IMAGE.exec(src);
  if (!match) return `<a href="${md.utils.escapeHtml(src)}" rel="noopener nofollow">${alt || 'Lihat gambar'}</a>`;
  const id = src.split('#')[0]!.split('/').at(-1)!;
  const size = match[1] ? ` width="${match[1]}" height="${match[2]}"` : '';
  const srcSet = match[1] && mediaSrcSet({ id, width: Number(match[1]) });
  const sources = srcSet ? ` srcset="${srcSet}" sizes="${token.meta?.gallery ? '(min-width: 64rem) 400px, 45vw' : '(min-width: 64rem) 800px, 90vw'}"` : '';
  return `<img src="${md.utils.escapeHtml(src.split('#')[0]!)}" alt="${alt}"${size}${sources}${typeof token.meta?.height === 'number' ? ` style="aspect-ratio:1/${token.meta.height.toFixed(4)}"` : style && ` style="${style}"`} loading="lazy" decoding="async">`;
};

// Judul halaman sudah memakai h1, jadi judul di dalam catatan turun satu tingkat.
md.core.ruler.push('shift_headings', (state) => {
  for (const token of state.tokens) {
    if (token.type === 'heading_open' || token.type === 'heading_close') {
      token.tag = `h${Math.min(6, Number(token.tag.slice(1)) + 1)}`;
    }
  }
});

md.renderer.rules.link_open = (tokens, index, options, _env, self) => {
  const token = tokens[index]!;
  if (/^https?:/i.test(String(token.attrGet('href') ?? ''))) token.attrSet('rel', 'noopener');
  return self.renderToken(tokens, index, options);
};

// Foto yang berurutan tanpa teks di antaranya dikumpulkan jadi kisi, supaya catatan berisi banyak foto tidak terlalu panjang.
md.core.ruler.push('photo_grid', (state) => {
  const { tokens } = state;
  const photosAt = (i: number) => {
    const parts = tokens[i]?.type === 'paragraph_open' && tokens[i]!.level === 0 ? (tokens[i + 1]?.children ?? []) : [];
    const photos = parts.filter((part) => part.type === 'image' && OWN_IMAGE.test(String(part.attrGet('src') ?? '')) && !placed(String(part.attrGet('src'))));
    return photos.length > 0 && parts.every((part) => photos.includes(part) || part.type === 'softbreak') ? photos : [];
  };
  const result: typeof tokens = [];
  for (let i = 0; i < tokens.length;) {
    const photos: ReturnType<typeof photosAt> = [];
    let end = i;
    for (let own = photosAt(end); own.length > 0; own = photosAt(end)) { photos.push(...own); end += 3; }
    if (photos.length > 1) {
      for (const photo of photos) photo.meta = { gallery: true };
      const sizes = photos.map((photo) => OWN_IMAGE.exec(String(photo.attrGet('src')))!);
      const inline = (children: typeof photos) => Object.assign(new state.Token('inline', '', 0), { children });
      result.push(new state.Token('photo_grid_open', 'div', 1));
      // Tanpa ukuran, tingginya belum diketahui, jadi tetap kisi biasa.
      if (sizes.every((size) => Number(size[1]) > 0 && Number(size[2]) > 0)) {
        const { columns, heights } = photoColumns(sizes.map((size) => Number(size[2]) / Number(size[1])));
        photos.forEach((photo, at) => { photo.meta = { gallery: true, height: heights?.[at] }; });
        for (const column of columns) result.push(new state.Token('photo_column_open', 'div', 1), inline(column.map((at) => photos[at]!)), new state.Token('photo_column_close', 'div', -1));
      } else result.push(inline(photos));
      result.push(new state.Token('photo_grid_close', 'div', -1));
      i = end;
    } else {
      result.push(tokens[i]!);
      i += 1;
    }
  }
  state.tokens = result;
});
md.renderer.rules.photo_grid_open = () => '<div class="photo-grid">';
md.renderer.rules.photo_grid_close = () => '</div>\n';
md.renderer.rules.photo_column_open = () => '<div>';
md.renderer.rules.photo_column_close = () => '</div>';

// Tabel lebar digeser di dalam kotaknya sendiri, bukan melebarkan halaman.
md.renderer.rules.table_open = () => '<div class="table-scroll" tabindex="0" role="region" aria-label="Tabel"><table>';
md.renderer.rules.table_close = () => '</table></div>';

export const renderMarkdown = (source: string): string => md.render(source);

/** Ringkasan teks polos untuk meta description saat cuplikan kosong. */
export function plainText(source: string, max = 155): string {
  const text = md.parse(source, {}).filter((t) => t.type === 'inline')
    .flatMap((t) => t.children ?? []).map((t) => (t.type === 'text' || t.type === 'code_inline' ? t.content : ' '))
    .join(' ').replace(/\s+/g, ' ').trim();
  return text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, '')}...`;
}
