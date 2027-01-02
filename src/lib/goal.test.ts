import { expect, test } from 'vitest';
import { countdown, formatRupiah, fromWibInput, goalPercent, parseRupiah, savingTip, shopOf, toWibInput } from './goal';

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

test('saran tabungan cukup untuk mencapai target, dan hanya memakai periode yang muat', () => {
  const tip = (price: number, saved: number, target: string, bought = false) => savingTip({ price, saved, target_at: `${target}T03:00:00Z`, bought }, '2027-01-02');
  // 150 hari lagi, kurang 13.500.000.
  expect(tip(18_000_000, 4_500_000, '2027-06-01')!.amounts).toEqual([{ unit: 'hari', amount: 90_000 }, { unit: 'minggu', amount: 630_000 }, { unit: 'bulan', amount: 2_700_000 }]);
  expect(tip(1_000_000, 0, '2027-01-12')!.amounts).toEqual([{ unit: 'hari', amount: 100_000 }, { unit: 'minggu', amount: 700_000 }]);
  // Dibulatkan ke atas, tetapi tidak melebihi kekurangannya.
  expect(tip(10_500, 0, '2027-01-05')!.amounts).toEqual([{ unit: 'hari', amount: 4000 }]);
  expect(tip(500, 0, '2027-01-03')!.amounts).toEqual([{ unit: 'hari', amount: 500 }]);
  expect(tip(100, 100, '2027-06-01')).toEqual({ text: 'Uangnya sudah cukup, tinggal beli!', amounts: [] });
  expect(tip(5000, 1000, '2027-01-01')).toEqual({ text: 'Masih kurang Rp4.000.', amounts: [] });
  expect(tip(5000, 1000, '2027-06-01', true)).toBeNull();
});

test('nama toko diambil dari alamatnya', () => {
  expect(['https://www.tokopedia.com/toko/kamera?src=a', 'https://shopee.co.id/x'].map(shopOf)).toEqual(['tokopedia.com', 'shopee.co.id']);
});
