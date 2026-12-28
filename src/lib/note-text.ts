import type { JSONContent } from '@tiptap/core';

/** Format di satu potongan tulisan: huruf awal, huruf akhir, lalu tebal, miring, atau coret. */
export type NoteStyle = [start: number, end: number, mark: 'b' | 'i' | 's'];
export interface NoteText { body: string; styles: NoteStyle[] }
export interface Segment { text: string; marks: NoteStyle[2][] }
export interface NoteBlock { list: boolean; lines: Segment[][] }

export const MAX_NOTE = 255;
/** Butir daftar disimpan sebagai baris biasa, jadi tetap rapi di tempat yang cuma menampilkan teks. */
const BULLET = '• ';
const marks = { b: 'bold', i: 'italic', s: 'strike' } as const;
const markKeys = Object.keys(marks) as (keyof typeof marks)[];

/** Dihitung seperti di database: satu emoji biasa adalah satu karakter. */
export const noteLength = (body: string) => Array.from(body).length;

/** Sama dengan cleanText di server. Kalau berbeda, posisi formatnya bergeser. */
const clean = (text: string) => text.normalize('NFC')
  // oxlint-disable-next-line no-control-regex -- karakter inilah yang memang dibuang
  .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u00ad\u200b\u200e\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, '')
  .replace(/(\p{M}{4})\p{M}+/gu, '$1');

function linesOf(node: JSONContent): Segment[][] {
  if (node.type === 'bulletList') {
    return (node.content ?? []).flatMap((item) => (item.content ?? []).flatMap(linesOf))
      .filter((line) => line.some(({ text }) => text.trim())).map((line) => [{ text: BULLET, marks: [] }, ...line]);
  }
  const lines: Segment[][] = [[]];
  for (const part of node.content ?? []) {
    if (part.type === 'hardBreak') lines.push([]);
    else lines.at(-1)!.push({ text: clean(part.text ?? ''), marks: markKeys.filter((key) => part.marks?.some(({ type }) => type === marks[key])) });
  }
  return lines;
}

/** Dari isi editor ke teks polos dan posisi formatnya. */
export function fromEditor(doc: JSONContent): NoteText {
  let letters = (doc.content ?? []).flatMap(linesOf)
    .flatMap((line, i) => [...(i ? [{ text: '\n', marks: [] }] : []), ...line])
    .flatMap((segment) => segment.text.split('').map((text) => ({ text, marks: segment.marks as Segment['marks'] })));
  letters = letters.filter(({ text }, i) => !(text === '\n' && letters[i - 1]?.text === '\n' && letters[i - 2]?.text === '\n'));
  const filled = ({ text }: Segment) => text.trim() !== '';
  letters = letters.slice(Math.max(0, letters.findIndex(filled)), letters.findLastIndex(filled) + 1);

  const styles = markKeys.flatMap((key) => {
    const found: NoteStyle[] = [];
    letters.forEach((letter, i) => {
      if (!letter.marks.includes(key)) return;
      const last = found.at(-1);
      if (last?.[1] === i) last[1] = i + 1;
      else found.push([i, i + 1, key]);
    });
    return found;
  });
  return { body: letters.map(({ text }) => text).join(''), styles };
}

/** Baris yang berurutan digabung jadi satu blok: tulisan biasa atau daftar. */
export function noteBlocks({ body, styles }: NoteText): NoteBlock[] {
  const blocks: NoteBlock[] = [];
  let at = 0;
  for (const line of body.split('\n')) {
    const list = line.startsWith(BULLET);
    const start = at + (list ? BULLET.length : 0);
    const end = at + line.length;
    const cuts = [...new Set([start, end, ...styles.flatMap(([from, to]) => [from, to]).filter((cut) => cut > start && cut < end)])].toSorted((a, b) => a - b);
    const segments = cuts.slice(1).map((to, i) => ({ text: body.slice(cuts[i], to), marks: markKeys.filter((key) => styles.some(([from, until, mark]) => mark === key && from <= cuts[i]! && until >= to)) }));
    if (blocks.at(-1)?.list === list) blocks.at(-1)!.lines.push(segments);
    else blocks.push({ list, lines: [segments] });
    at = end + 1;
  }
  return blocks;
}

export function toEditor(note: NoteText): JSONContent {
  const paragraph = (line: Segment[]): JSONContent => ({ type: 'paragraph', content: line.map(({ text, marks: own }) => ({ type: 'text', text, marks: own.map((key) => ({ type: marks[key] })) })) });
  return {
    type: 'doc',
    content: noteBlocks(note).flatMap(({ list, lines }) => (list ? [{ type: 'bulletList', content: lines.map((line) => ({ type: 'listItem', content: [paragraph(line)] })) }] : lines.map(paragraph))),
  };
}
