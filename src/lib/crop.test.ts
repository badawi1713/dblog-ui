import { describe, expect, it } from 'vitest';
import { CORNERS, type Crop, moveCrop, RATIOS, type Ratio, resizeCrop, startCrop } from './crop';

const inside = ({ x, y, w, h }: Crop) => [x, y, 1 - x - w, 1 - y - h].every((gap) => gap >= -1e-9) && w > 0 && h > 0;
const ratios = Object.keys(RATIOS) as Ratio[];

describe('bingkai crop', () => {
  it.each(ratios)('%s: rasionya benar, dan selalu di dalam foto walau ditarik jauh', (ratio) => {
    for (const photo of [4 / 3, 3 / 4, 1, 5, 0.2]) {
      const start = startCrop(ratio, photo);
      const target = RATIOS[ratio];
      const check = (crop: Crop) => { expect(inside(crop)).toBe(true); if (target) expect((crop.w * photo) / crop.h).toBeCloseTo(target); };
      check(start);
      for (const corner of CORNERS) for (const [dx, dy] of [[2, 2], [-2, -2], [0.1, -0.2], [-0.05, 0], [0, 0.1]] as const) {
        check(resizeCrop(start, corner, dx, dy, ratio, photo));
        check(moveCrop(start, dx, dy));
      }
    }
  });

  it('memakai seluruh sisi terpendek foto', () => {
    expect(startCrop('1:1', 2)).toEqual({ x: 0.25, y: 0, w: 0.5, h: 1 });
  });

  it('sudut di seberang yang ditarik tetap di tempat', () => {
    const crop = resizeCrop({ x: 0.2, y: 0.2, w: 0.6, h: 0.6 }, 'kiri atas', 0.1, 0.2, 'Bebas', 1);
    expect(crop.x).toBeCloseTo(0.3);
    expect(crop.y).toBeCloseTo(0.4);
    expect(crop.x + crop.w).toBeCloseTo(0.8);
    expect(crop.y + crop.h).toBeCloseTo(0.8);
  });
});
