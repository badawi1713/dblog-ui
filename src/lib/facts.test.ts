import { expect, test } from 'vitest';
import { factSource, factsFor } from './facts';

const dates = Array.from({ length: 20 }, (_, index) => new Date(Date.UTC(2026, 11, 28 + index)).toISOString().slice(0, 10));

test('tiap hari ada tiga fakta, dan tidak ada yang berulang selama 20 hari', () => {
  const facts = dates.flatMap((date) => { expect(factsFor(date)).toHaveLength(3); return factsFor(date); });
  expect(new Set(facts.map(({ text }) => text)).size).toBe(60);
  expect(new Set(facts.map(factSource)).size).toBe(60);
});

test('tanggal yang sama selalu memberi fakta yang sama, dan urutannya berulang di hari ke-21', () => {
  expect(factsFor('2026-12-28')).toBe(factsFor('2026-12-28'));
  expect(factsFor('2027-01-17')).toBe(factsFor('2026-12-28'));
  expect(factsFor('2026-12-29')).not.toBe(factsFor('2026-12-28'));
});
