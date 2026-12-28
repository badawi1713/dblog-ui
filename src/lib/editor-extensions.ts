import Image from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import { MarkdownManager } from '@tiptap/markdown';
import StarterKit from '@tiptap/starter-kit';
import type { JSONContent, MarkdownRendererHelpers, RenderContext } from '@tiptap/core';
import Paragraph from '@tiptap/extension-paragraph';
import { imageView } from './editor-image';
import { isSafeLink, OWN_IMAGE, POKEMON_IMAGE, renderMarkdown } from './markdown';

/**
 * Editor hanya mengenal elemen di daftar ini. HTML yang ditempel dari tempat lain dibaca ulang lewat daftar yang sama,
 * jadi <script>, <iframe>, <form>, dan atribut seperti onclick hilang sebelum masuk ke tulisan.
 */
const SafeParagraph = Paragraph.extend({
  // Bawaan Tiptap tidak menandai teks biasa yang diawali "1. " atau "# ", sehingga berubah menjadi daftar atau judul setelah disimpan.
  renderMarkdown(node: JSONContent, helpers: MarkdownRendererHelpers, context: RenderContext) {
    return (this.parent?.(node, helpers, context) ?? '').replace(/^(\s*\d+)([.)])(?=\s)|^(\s*)([#>+-])/gm, (_all, number, dot, space, mark) =>
      number === undefined ? `${space}\\${mark}` : `${number}\\${dot}`);
  },
});

export const contentExtensions = [
  SafeParagraph,
  // Markdown tidak punya garis bawah, jadi formatnya akan hilang saat disimpan.
  StarterKit.configure({
    underline: false,
    paragraph: false,
    link: { openOnClick: false, protocols: ['mailto'], isAllowedUri: (url) => isSafeLink(url ?? '') },
  }),
  TableKit.configure({ table: { resizable: false } }),
  Image.extend({
    addNodeView: () => imageView,
    parseHTML: () => [{ tag: 'img[src]', getAttrs: (element) => ([OWN_IMAGE, POKEMON_IMAGE].some((own) => own.test(element.getAttribute('src') ?? '')) ? null : false) }],
  }),
];

const manager = new MarkdownManager({ extensions: contentExtensions });

/** Benar kalau tulisan ini tampil sama persis setelah dibuka dan disimpan lewat editor visual. */
export function survivesVisualEditor(source: string): boolean {
  try {
    return renderMarkdown(manager.serialize(manager.parse(source))) === renderMarkdown(source);
  } catch {
    return false;
  }
}
