import { describe, expect, it } from 'vitest';
import { survivesVisualEditor } from './editor-extensions';

const ID = '0190c3e2-7b1a-7c4e-9a51-3f2d8e6b1a00';

describe('Markdown tidak berubah setelah lewat editor visual', () => {
  it.each([
    '', '# A\n\n## B\n\n### C\n\n#### D', '**tebal** *miring* ~~coret~~ `kode` ***keduanya***',
    '- a\n- b\n  - c\n\n1. x\n2. y', '> kutip\n>\n> dua', '```ts\nconst a = 1 < 2;\n```',
    '| Set | Beban |\n|---|---|\n| 1 | 60 kg |\n| 2 | **70** |',
    `![Sketsa](/api/v1/media/${ID}#1600x900)`, `![Sketsa](/api/v1/media/${ID}#1600x900-50-tengah)`, 'halo\n\n![Pikachu](/api/v1/pokedex/25/sprite#96x96)\n\nlagi', '[tautan](https://contoh.id/a_b?c=1&d=2)', 'satu\n\n---\n\ndua', 'baris satu  \nbaris dua',
    'teks <b>x</b> & 5 < 6 dan 1 * 2 * 3', 'snake_case_kata dan 2_000', 'https://contoh.id/langsung', '\\# bukan judul', '\\*bintang\\*', '1\\. bukan daftar', 'angka\n\\- bukan butir\n\\> bukan kutipan', '-5 derajat', '#tagar dan **tebal**', '+62 812',
    '<script>alert(1)</script>', '<iframe src="https://jahat.example"></iframe>',
  ])('%s', (source) => expect(survivesVisualEditor(source)).toBe(true));

  it('mengenali tulisan yang tidak bisa dibuka utuh', () => {
    // Daftar centang tidak punya padanan di editor visual, jadi tulisan seperti ini dibuka di mode Markdown.
    expect(survivesVisualEditor('- [ ] tugas')).toBe(false);
  });
});

it('kartu lokasi tetap sama setelah disimpan lewat editor visual', () => {
  const url = 'https://maps.app.goo.gl/ataAvrFunNJ1gYiZ7';
  for (const source of [url, `[Kopi Senja](${url})`, `📍 [Kopi Senja](${url})`]) expect(survivesVisualEditor(source)).toBe(true);
});

it.each([
  'Ini ==penting== ya', '=={pink}satu== =={biru}dua==', '=={pink}satu===={biru}dua==', '==a **b** c==', '**a ==b== c**', '=={hijau}**semua**==',
  '[==tautan==](https://contoh.id)', '==baca [tautan](https://contoh.id) ini==', '- =={biru}butir==', '| A |\n|---|\n| ==b== |', 'a == b == c', '# =={pink}Judul==',
])('stabilo tetap sama setelah disimpan: %s', (source) => expect(survivesVisualEditor(source)).toBe(true));
