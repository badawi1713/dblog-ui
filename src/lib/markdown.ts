import MarkdownIt from 'markdown-it';
import { mediaSrcSet } from './api';

// html: false membuat semua tag HTML di catatan tampil sebagai teks, jadi script tidak pernah berjalan.
const md = new MarkdownIt({ html: false, linkify: true, typographer: false });

/** Alamat yang boleh menjadi tautan: http, https, mailto, dan halaman di website ini. */
export const isSafeLink = (url: string) => /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(url.trim());
md.validateLink = isSafeLink;

/** Hanya gambar dari website sendiri. Ukuran dibawa di ujung alamat, misalnya #1600x900, supaya halaman tidak bergeser. */
export const OWN_IMAGE = /^\/api\/v1\/media\/[0-9a-f-]{36}(?:#(\d{1,5})x(\d{1,5}))?$/;

md.renderer.rules.image = (tokens, index) => {
  const token = tokens[index]!;
  const src = String(token.attrGet('src') ?? '');
  const alt = md.utils.escapeHtml(token.content);
  const match = OWN_IMAGE.exec(src);
  if (!match) return `<a href="${md.utils.escapeHtml(src)}" rel="noopener nofollow">${alt || 'Lihat gambar'}</a>`;
  const id = src.split('#')[0]!.split('/').at(-1)!;
  const size = match[1] ? ` width="${match[1]}" height="${match[2]}"` : '';
  const srcSet = match[1] && mediaSrcSet({ id, width: Number(match[1]) });
  const sources = srcSet ? ` srcset="${srcSet}" sizes="(min-width: 64rem) 800px, 90vw"` : '';
  return `<img src="${md.utils.escapeHtml(src.split('#')[0]!)}" alt="${alt}"${size}${sources} loading="lazy" decoding="async">`;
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
