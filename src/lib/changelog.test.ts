import { expect, test } from 'vitest';
import pkg from '../../package.json';
import { currentVersion, releases } from './changelog';

const weight = (version: string) => version.split('.').reduce((sum, part) => sum * 1000 + Number(part), 0);

test('versi teratas sama dengan package.json', () => {
  expect(currentVersion).toBe(pkg.version);
});

test('urut dari yang terbaru, dan tiap versi ringkas', () => {
  releases.forEach((release, i) => {
    expect(release.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(release.date).toMatch(/^20\d{2}-\d{2}-\d{2}$/);
    expect(release.changes.length).toBeGreaterThan(0);
    expect(release.changes.length).toBeLessThanOrEqual(5);
    for (const change of release.changes) expect(change.length).toBeLessThanOrEqual(90);
    const older = releases[i + 1];
    if (older) {
      expect(weight(release.version)).toBeGreaterThan(weight(older.version));
      expect(release.date >= older.date).toBe(true);
    }
  });
});
