import { expect, test } from 'vitest';
import { countdown, formatRupiah, fromWibInput, goalPercent, parseRupiah, toWibInput } from './goal';

test('rupiah ditulis dengan titik, dan dibaca dengan atau tanpa titik', () => {
  expect(formatRupiah(18_000_000)).toBe('Rp18.000.000');
  expect(['18.000.000', 'Rp 18000000', '0', '', 'abc'].map(parseRupiah)).toEqual([18_000_000, 18_000_000, 0, null, null]);
});

test('100% hanya kalau uangnya cukup, dan tidak pernah lebih', () => {
  expect([[0, 100], [9_999_999, 10_000_000], [10, 10], [30, 10]].map(([saved, price]) => goalPercent({ saved: saved!, price: price! }))).toEqual([0, 99, 100, 100]);
});

test('hitung mundur memakai tanggal di Jakarta', () => {
  const at = (target_at: string, bought = false) => countdown({ target_at, bought }, '2027-01-02');
  // 18.00 UTC tanggal 2 sudah tanggal 3 di Jakarta.
  expect(at('2027-01-02T18:00:00Z')).toBe('1 hari lagi');
  expect(at('2027-01-02T16:00:00Z')).toBe('Targetnya hari ini');
  expect(at('2026-12-30T03:00:00Z')).toBe('Lewat 3 hari dari target');
  expect(at('2026-12-30T03:00:00Z', true)).toBe('Sudah terbeli');
});

test('isian waktu selalu WIB, bolak-balik tanpa bergeser', () => {
  expect(toWibInput('2027-06-01T03:00:00.000Z')).toBe('2027-06-01T10:00');
  expect(new Date(fromWibInput('2027-06-01T10:00')).toISOString()).toBe('2027-06-01T03:00:00.000Z');
  expect(fromWibInput('')).toBe('');
});
