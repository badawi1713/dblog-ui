import { describe, expect, it } from 'vitest';
import { readLayout, writeLayout } from './image-layout';
import { renderMarkdown } from './markdown';

const src = '/api/v1/media/0190c3e2-7b1a-7c4e-9a51-3f2d8e6b1a00';

describe('ukuran dan posisi gambar', () => {
  it('dibaca dan ditulis di ujung alamat', () => {
    expect(readLayout(`${src}#1600x900`)).toEqual({ width: 1600, height: 900, percent: null, align: 'kiri' });
    expect(readLayout(`${src}#1600x900-50-kanan`)).toEqual({ width: 1600, height: 900, percent: 50, align: 'kanan' });
    expect(readLayout(src)).toBeNull();
    expect(writeLayout(`${src}#1600x900`, { width: 1600, height: 900, percent: 3, align: 'tengah' })).toBe(`${src}#1600x900-10-tengah`);
  });
  it('dipakai di website, dan gambar yang diatur tidak ditarik ke kisi foto', () => {
    const html = renderMarkdown(`![a](${src}#1600x900-50-tengah)\n\n![b](${src}#1600x900-30-kanan)`);
    expect(html).toContain('style="display:block;width:50%;height:auto;margin:0 auto"');
    expect(html).toContain('width:30%;height:auto;margin:0 0 0 auto');
    expect(html).not.toContain('photo-grid');
    expect(renderMarkdown('![Pikachu](/api/v1/pokedex/25/sprite#96x96-20-kanan)')).toContain('width:20%');
  });
  it('menolak akhiran yang aneh', () => {
    for (const end of ['-50', '-50-atas', '-50-kiri;color:red', '-5000-kiri']) expect(renderMarkdown(`![a](${src}#1600x900${end})`)).not.toContain('<img');
  });
});
