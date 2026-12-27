import { expect, it } from 'vitest';
import { pageNumbers } from './pages';

it('selalu memuat halaman pertama dan terakhir', () => {
  expect(pageNumbers(1, 17)).toEqual([1, 2, null, 17]);
  expect(pageNumbers(4, 17)).toEqual([1, 2, 3, 4, 5, null, 17]);
  expect(pageNumbers(9, 17)).toEqual([1, null, 8, 9, 10, null, 17]);
  expect(pageNumbers(17, 17)).toEqual([1, null, 16, 17]);
  expect(pageNumbers(2, 3)).toEqual([1, 2, 3]);
  expect(pageNumbers(99, 3)).toEqual([1, 2, 3]);
});
