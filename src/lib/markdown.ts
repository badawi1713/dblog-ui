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

export const HIGHLIGHTS = ['kuning', 'hijau', 'biru', 'pink'] as const;
export type Highlight = (typeof HIGHLIGHTS)[number];
/** ==teks== berwarna kuning, =={pink}teks== berwarna lain. Dipakai juga oleh editor visual, supaya keduanya selalu membaca hal yang sama. */
export const HIGHLIGHT = new RegExp(String.raw`^==(?:\{(${HIGHLIGHTS.join('|')})\})?(?=[^\s=])((?:(?!==)[^\n])*[^\s=])==(?!=)`);

md.inline.ruler.before('emphasis', 'highlight', (state, silent) => {
  if (state.src.charCodeAt(state.pos) !== 0x3d) return false;
  const match = HIGHLIGHT.exec(state.src.slice(state.pos, state.posMax));
  if (!match) return false;
  const [all, color = 'kuning', inner = ''] = match;
  const { pos, posMax } = state;
  if (!silent) {
    state.push('mark_open', 'mark', 1).attrSet('class', `mark-${color}`);
    state.pos = pos + all.length - 2 - inner.length;
    state.posMax = state.pos + inner.length;
    state.md.inline.tokenize(state);
    state.push('mark_close', 'mark', -1);
  }
  state.pos = pos + all.length;
  state.posMax = posMax;
  return true;
});

/** Hanya alamat Google Maps yang dikenal. Garis miring setelah domain mencegah domain lain menyamar. */
const MAPS_LINK = /^https?:\/\/(?:maps\.app\.goo\.gl\/|goo\.gl\/maps\/|(?:www\.)?google\.(?:com|co\.id)\/maps(?:[/?]|$)|maps\.google\.(?:com|co\.id)\/)/i;
// MapPin dari Phosphor. Ditulis di sini karena isi catatan berupa teks HTML, bukan komponen React.
const PIN = '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 256 256" fill="currentColor"><path d="M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z"/></svg>';

// Link Google Maps yang sendirian di satu paragraf menjadi kartu lokasi. Tidak ada yang dimuat dari Google sebelum diklik.
md.core.ruler.push('place_card', (state) => {
  state.tokens.forEach((token, i) => {
    const inline = state.tokens[i + 1];
    if (token.type !== 'paragraph_open' || token.level !== 0 || !inline?.children) return;
    // Pin yang diketik sendiri di depan link dibuang, karena kartunya sudah punya ikon.
    const parts = inline.children.filter((part) => part.type !== 'text' || !/^\s*(?:📍\s*)?$/u.test(part.content));
    const [open, ...rest] = parts;
    const close = rest.pop();
    if (open?.type !== 'link_open' || close?.type !== 'link_close' || !MAPS_LINK.test(String(open.attrGet('href') ?? ''))) return;
    if (rest.some((part) => part.type === 'link_open' || part.type === 'image')) return;
    const typed = rest.map((part) => part.content).join('').trim();
    const label = new state.Token('place_label', '', 0);
    label.content = !typed || /^https?:\/\//i.test(typed) ? 'Lihat lokasi' : typed;
    token.attrSet('class', 'place-card');
    inline.children = [open, label, close];
  });
});
md.renderer.rules.place_label = (tokens, index) => `${PIN}<span><strong>${md.utils.escapeHtml(tokens[index]!.content)}</strong><span>Buka di Google Maps</span></span>`;

// Tabel lebar digeser di dalam kotaknya sendiri, bukan melebarkan halaman.
md.renderer.rules.table_open = () => '<div class="table-scroll" tabindex="0" role="region" aria-label="Tabel"><table>';
md.renderer.rules.table_close = () => '</table></div>';

export const renderMarkdown = (source: string): string => md.render(source);

/** Ringkasan teks polos untuk meta description saat cuplikan kosong. */
export function plainText(source: string, max = 155): string {
  const text = md.parse(source, {}).filter((t) => t.type === 'inline')
    .flatMap((t) => t.children ?? []).map((t) => (t.type === 'text' || t.type === 'code_inline' || t.type === 'place_label' ? t.content : ' '))
    .join(' ').replace(/\s+/g, ' ').trim();
  return text.length <= max ? text : `${text.slice(0, max).replace(/\s+\S*$/, '')}...`;
}
