import { expect, test } from 'vitest';
import { fromEditor, noteBlocks, noteLength, type NoteText, toEditor } from './note-text';

const roundTrip = (note: NoteText) => fromEditor(toEditor(note));
const text = (value: string, ...marks: string[]) => ({ type: 'text', text: value, marks: marks.map((type) => ({ type })) });

test.each<NoteText>([
  { body: '', styles: [] },
  { body: 'Halo\n\nbaris dua\nbaris tiga', styles: [] },
  { body: '<b>x</b> *bintang* 1. angka\n# pagar', styles: [] },
  { body: 'tebal miring 😀 coret', styles: [[0, 5, 'b'], [3, 12, 'i'], [13, 15, 's']] },
  { body: 'Belanja:\n• kopi susu\n• gula\n\nudah', styles: [[11, 15, 'b']] },
])('isi yang dibuka lalu disimpan lagi tetap sama: $body', (note) => expect(roundTrip(note)).toEqual(note));

test('dirapikan seperti di server, dan formatnya ikut bergeser', () => {
  const doc = { type: 'doc', content: [{ type: 'paragraph' }, { type: 'paragraph', content: [text('  a\u200b\u202eb'), text('cd', 'bold')] }, { type: 'paragraph' }, { type: 'paragraph' }, { type: 'paragraph' }, { type: 'paragraph', content: [text('e ', 'bold', 'strike')] }, { type: 'bulletList', content: [{ type: 'listItem', content: [{ type: 'paragraph' }] }] }] };
  expect(fromEditor(doc)).toEqual({ body: 'abcd\n\ne', styles: [[2, 4, 'b'], [6, 7, 'b'], [6, 7, 's']] });
});

test('potongannya mengikuti format yang bertumpuk', () => {
  expect(noteBlocks({ body: 'abcd', styles: [[0, 3, 'b'], [1, 4, 'i']] })).toEqual([{ list: false, lines: [[{ text: 'a', marks: ['b'] }, { text: 'bc', marks: ['b', 'i'] }, { text: 'd', marks: ['i'] }]] }]);
});

test('emoji biasa dihitung satu karakter', () => expect(noteLength('hai 😀')).toBe(5));
