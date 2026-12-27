import { expect, test } from 'vitest';
import { formatMoment } from './format';

test('tanggal catatan memuat hari, dan jamnya kalau ada', () => {
  expect(formatMoment('2026-12-01', null)).toBe('Selasa, 1 Desember 2026');
  expect(formatMoment('2026-12-27', '15:28')).toBe('Minggu, 27 Desember 2026, 15.28');
});
