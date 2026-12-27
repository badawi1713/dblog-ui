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
  ])('tidak menghasilkan elemen berbahaya dari %s', (source) => {
    const html = renderMarkdown(source);
    expect(html).not.toMatch(/<script|<[^>]*\son\w+=|(?:href|src)="(?:javascript|data):/i);
  });

  it('memberi ukuran pada gambar sendiri', () => {
    expect(renderMarkdown(`![Sketsa](/api/v1/media/${ID}#1600x900)`))
      .toContain(`<img src="/api/v1/media/${ID}" alt="Sketsa" width="1600" height="900" loading="lazy"`);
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
