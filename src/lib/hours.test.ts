import { describe, expect, it } from 'vitest';
import { axisHours, dayParts, formatHours, totalMinutes } from './hours';

const flat = (minutes: number) => Array.from({ length: 24 }, () => minutes);

describe('grafik jam', () => {
  it('menjumlah menit dan membulatkan sumbu ke kelipatan tiga jam', () => {
    expect(totalMinutes(flat(10))).toBe(240);
    expect(totalMinutes(null)).toBeNull();
    expect(axisHours([{ date: '2026-12-27', coding: flat(10), screen: flat(20) }])).toBe(9);
    expect(axisHours([{ date: '2026-12-27', coding: null, screen: null }])).toBe(3);
  });

  it('menulis lama waktu', () => {
    expect([null, 0, 45, 60, 336].map(formatHours)).toEqual(['belum tercatat', 'nggak ada', '45 menit', '1 jam', '5,6 jam']);
  });

  it('membagi 24 jam tanpa celah', () => {
    expect(dayParts.map(({ from }) => from).slice(1)).toEqual(dayParts.map(({ to }) => to).slice(0, -1));
    expect(dayParts.at(-1)!.to).toBe(24);
  });
});
