import { describe, expect, it } from 'vitest';
import { plainText, renderMarkdown } from './markdown';

const ID = '0190c3e2-7b1a-7c4e-9a51-3f2d8e6b1a00';

describe('renderMarkdown', () => {
  it.each([
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '[klik](javascript:alert(1))',
    '![x](javascript:alert(1))',
    '![x](/api/v1/media/a" onerror="alert(1))',
    '![" onerror="alert(1)](https://contoh.id/a.png)',
    '[x](data:text/html;base64,PHNjcmlwdD4=)',
    '<iframe src="https://jahat.example/masuk"></iframe>',
    '<form action="https://jahat.example"><input name="password"></form>',
    '<a href="https://jahat.example" onclick="x()">Masuk</a>',
    '<svg onload=alert(1)>',
    '<meta http-equiv="refresh" content="0;url=https://jahat.example">',
    '[x](vbscript:msgbox(1))',
    '[x](JaVaScRiPt:alert(1))',
    '[x](&#106;avascript:alert(1))',
    '[x](//jahat.example/masuk)',
    '[x]: javascript:alert(1)\n\n[x]',
  ])('tidak menghasilkan elemen berbahaya dari %s', (source) => {
    const html = renderMarkdown(source);
    expect(html).not.toMatch(/<(?:script|iframe|form|input|svg|meta|object|embed|style)|<[^>]*\son\w+=|(?:href|src)="(?:javascript|vbscript|data|\/\/)/i);
  });

  it('memberi ukuran pada gambar sendiri', () => {
    expect(renderMarkdown(`![Sketsa](/api/v1/media/${ID}#1600x900)`))
      .toContain(`<img src="/api/v1/media/${ID}" alt="Sketsa" width="1600" height="900" srcset="/api/v1/media/${ID}?w=480 480w, /api/v1/media/${ID}?w=960 960w, /api/v1/media/${ID} 1600w" sizes="(min-width: 64rem) 800px, 90vw" loading="lazy"`);
  });

  it('mengubah gambar luar menjadi tautan', () => {
    const html = renderMarkdown('![Foto](https://contoh.id/a.png)');
    expect(html).not.toContain('<img');
    expect(html).toContain('href="https://contoh.id/a.png"');
  });

  it('menurunkan judul satu tingkat', () => {
    expect(renderMarkdown('# Set utama')).toBe('<h2>Set utama</h2>\n');
  });
});

describe('plainText', () => {
  it('membuang penanda Markdown dan memotong di batas kata', () => {
    expect(plainText('# Judul\n\nIsi **tebal** dan [tautan](https://a.id)')).toBe('Judul Isi tebal dan tautan');
    const cut = plainText('kata '.repeat(100));
    expect(cut.length).toBeLessThanOrEqual(158);
    expect(cut).toMatch(/kata\.\.\.$/);
  });
});

describe('kisi foto', () => {
  const photo = (n: number) => `![Foto ${n}](/api/v1/media/00000000-0000-4000-8000-00000000000${n}#1200x900)`;

  it('mengumpulkan foto yang berurutan, dan memisahkannya saat ada teks', () => {
    const html = renderMarkdown([photo(1), photo(2), 'Lalu pulang.', `${photo(3)}\n${photo(4)}`].join('\n\n'));
    expect(html.match(/class="photo-grid"/g)).toHaveLength(2);
    expect(html.match(/<img /g)).toHaveLength(4);
    expect(html).toContain('45vw');
    expect(html).toContain('<p>Lalu pulang.</p>');
  });

  it('membagi foto ke dua kolom yang rata, dan tetap kisi biasa kalau ukurannya tidak diketahui', () => {
    const html = renderMarkdown([1, 2, 3, 4, 5].map(photo).join('\n\n'));
    expect(html.split('</div>').map((part) => [...part.matchAll(/alt="Foto (\d)"/g)].map((m) => m[1]).join(''))).toEqual(['135', '24', '', '']);
    expect(html.match(/aspect-ratio:/g)).toHaveLength(5);
    const plain = renderMarkdown([photo(1), photo(2).replace('#1200x900', '')].join('\n\n'));
    expect(plain).not.toMatch(/<div>|aspect-ratio/);
  });

  it('membiarkan satu foto, foto di tengah kalimat, dan alamat luar', () => {
    for (const source of [photo(1), `Lihat ${photo(1)} dan ${photo(2)}`, '![a](https://luar.example/a.png)\n\n![b](https://luar.example/b.png)']) {
      expect(renderMarkdown(source)).not.toContain('photo-grid');
    }
  });
});
