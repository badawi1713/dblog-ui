import { expect, it } from 'vitest';
import { rowSpan } from './gallery';

it('mengubah bentuk gambar menjadi tinggi baris, dan memotong yang terlalu panjang', () => {
  expect(rowSpan({ width: 1000, height: 1000 })).toBe(53);
  expect(rowSpan({ width: 1200, height: 900 })).toBe(41);
  expect(rowSpan({ width: 100, height: 5000 })).toBe(93);
  expect(rowSpan({ width: 5000, height: 100 })).toBe(28);
});
