import { expect, test } from 'vitest';
import { birthInfo, fileNameOf, parseSkills } from './passport-card';

test('keahlian dipisah koma atau baris baru, tanpa isi kosong dan kembar', () => {
  expect(parseSkills('React,  , react,\nFigma,Tailwind   CSS,')).toEqual(['React', 'Figma', 'Tailwind CSS']);
  expect(parseSkills(' , ,')).toEqual([]);
});

test('keahlian dibatasi 8, masing-masing 20 karakter', () => {
  expect(parseSkills(Array.from({ length: 12 }, (_, index) => `skill ${index}`).join(','))).toHaveLength(8);
  expect(parseSkills('a'.repeat(60))).toEqual(['a'.repeat(20)]);
});

test('nama berkas aman untuk nama apa pun', () => {
  expect(fileNameOf('Sità Dewi / 2')).toBe('paspor-sita-dewi-2.png');
  expect(fileNameOf('さくら')).toBe('paspor.png');
});

test('zodiak, bulan, dan umur dihitung dari tanggal lahir', () => {
  expect(birthInfo('2000-08-22', '2026-12-28')).toEqual({ sign: 'leo', month: 'Agustus', age: 26 });
  expect(birthInfo('2000-12-29', '2026-12-28')).toEqual({ sign: 'capricorn', month: 'Desember', age: 25 });
  expect(birthInfo('2000-12-28', '2026-12-28')?.age).toBe(26);
  for (const [date, sign] of [['2000-01-19', 'capricorn'], ['2000-01-20', 'aquarius'], ['2000-02-29', 'pisces'], ['2000-03-21', 'aries'], ['2000-12-21', 'sagittarius'], ['2000-12-22', 'capricorn']]) expect(birthInfo(date!, '2026-12-28')?.sign).toBe(sign);
});

test('tanggal lahir yang kosong, belum terjadi, atau terlalu lama diabaikan', () => {
  for (const date of ['', '2026-12-29', '0200-01-01', '12-28']) expect(birthInfo(date, '2026-12-28')).toBeNull();
});
