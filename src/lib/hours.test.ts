import { describe, expect, it } from 'vitest';
import { dayParts, formatHours, hasHours, hoursSummary, smoothLine, totalMinutes } from './hours';

const flat = (minutes: number) => Array.from({ length: 24 }, () => minutes);

describe('grafik jam', () => {
  it('menjumlah menit dan mengenali hari yang punya jam', () => {
    expect(totalMinutes(flat(10))).toBe(240);
    expect(totalMinutes(null)).toBeNull();
    const day = (coding: number[] | null, screen: number[] | null) => ({ date: '2026-12-27', coding, screen });
    expect([undefined, day(null, null), day(flat(0), null), day(flat(0), flat(1))].map(hasHours)).toEqual([false, false, false, true]);
    expect(hoursSummary(day(flat(14), flat(0)))).toBe('Ngoding 5,6 jam, layar laptop nggak ada');
    expect(hoursSummary(day(flat(10), null))).toBe('Ngoding 4 jam');
  });

  it('menulis lama waktu', () => {
    expect([0, 45, 60, 336].map(formatHours)).toEqual(['nggak ada', '45 menit', '1 jam', '5,6 jam']);
  });

  it('membuat garis halus yang tidak melewati data aslinya', () => {
    const hourly = Array.from({ length: 24 }, (_, hour) => [0, 25, 60, 60, 34, 50, 0, 3][hour % 8]!);
    const curves = smoothLine(hourly).match(/C[^CH]+/g)!.map((curve) => curve.slice(1).split(' ').map(Number));
    expect(curves).toHaveLength(23);
    curves.forEach(([, first, , second, x, end], i) => {
      const [from, to] = [60 - hourly[i]!, 60 - hourly[i + 1]!];
      expect([x, end]).toEqual([i + 1.5, to]);
      for (const y of [first!, second!]) {
        expect(y).toBeGreaterThanOrEqual(Math.min(from, to) - 0.01);
        expect(y).toBeLessThanOrEqual(Math.max(from, to) + 0.01);
      }
    });
  });

  it('membagi 24 jam tanpa celah', () => {
    expect(dayParts.map(({ from }) => from).slice(1)).toEqual(dayParts.map(({ to }) => to).slice(0, -1));
    expect(dayParts.at(-1)!.to).toBe(24);
  });
});
