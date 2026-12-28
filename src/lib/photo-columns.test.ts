import { expect, test } from 'vitest';
import { photoColumns } from './photo-columns';

const sum = (heights: number[], column: number[]) => column.reduce((total, i) => total + heights[i]!, 0);

test('jumlah ganjil dengan ukuran sama berakhir rata', () => {
  const { columns, heights } = photoColumns(Array(7).fill(1.25));
  expect(columns).toEqual([[0, 2, 4, 6], [1, 3, 5]]);
  expect(sum(heights!, columns[0])).toBeCloseTo(sum(heights!, columns[1]));
});

test('jumlah genap dengan ukuran sama tidak dipotong sama sekali', () => {
  expect(photoColumns([1, 1, 1, 1])).toEqual({ columns: [[0, 2], [1, 3]], heights: [1, 1, 1, 1] });
});

test('foto masuk ke kolom yang lebih pendek', () => {
  expect(photoColumns([1.8, 0.6, 0.6, 0.6]).columns).toEqual([[0], [1, 2, 3]]);
});

test('tidak diratakan kalau fotonya harus dipotong lebih dari seperlima', () => {
  expect(photoColumns([1, 1, 1]).heights).toBeNull();
  expect(photoColumns([1, 1, 1, 1, 1]).heights).not.toBeNull();
});
