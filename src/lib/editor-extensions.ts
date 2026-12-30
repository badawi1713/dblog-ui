import Image from '@tiptap/extension-image';
import { TableKit } from '@tiptap/extension-table';
import { MarkdownManager } from '@tiptap/markdown';
import StarterKit from '@tiptap/starter-kit';
import { type JSONContent, Mark, markInputRule, type MarkdownRendererHelpers, type RenderContext } from '@tiptap/core';
import Paragraph from '@tiptap/extension-paragraph';
import { imageView } from './editor-image';
import { HIGHLIGHT, HIGHLIGHTS, isSafeLink, OWN_IMAGE, POKEMON_IMAGE, renderMarkdown } from './markdown';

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

/** Stabilo. Disimpan sebagai ==teks==, lihat HIGHLIGHT di lib/markdown.ts. */
const HighlightMark = Mark.create({
  name: 'highlight',
  addAttributes: () => ({
    color: {
      default: 'kuning',
      parseHTML: (element) => HIGHLIGHTS.find((color) => element.classList.contains(`mark-${color}`)) ?? 'kuning',
      renderHTML: ({ color }) => ({ class: `mark-${color}` }),
    },
  }),
  parseHTML: () => [{ tag: 'mark' }],
  renderHTML: ({ HTMLAttributes }) => ['mark', HTMLAttributes, 0],
  addInputRules() { return [markInputRule({ find: /(?:^|\s)(==([^\s=](?:[^=]*[^\s=])?)==)$/, type: this.type })]; },
  markdownTokenizer: {
    name: 'highlight',
    level: 'inline',
    start: (source) => source.indexOf('=='),
    tokenize(source, _tokens, lexer) {
      const match = HIGHLIGHT.exec(source);
      return match ? { type: 'highlight', raw: match[0], color: match[1] ?? 'kuning', tokens: lexer.inlineTokens(match[2]!) } : undefined;
    },
  },
  parseMarkdown: (token, helpers) => helpers.applyMark('highlight', helpers.parseInline(token.tokens ?? []), { color: token.color }),
  renderMarkdown: (node, helpers) => `==${node.attrs?.color && node.attrs.color !== 'kuning' ? `{${node.attrs.color}}` : ''}${helpers.renderChildren(node)}==`,
});

export const contentExtensions = [
  SafeParagraph,
  HighlightMark,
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
