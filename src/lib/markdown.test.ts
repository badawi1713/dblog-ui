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
