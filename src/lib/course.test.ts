import { expect, test } from 'vitest';
import { passedElsewhere } from './course';

test('pertemuan di catatan yang sedang diedit tidak dihitung dua kali', () => {
  const course = { id: 'a', passed: 7 };
  expect(passedElsewhere(course, null)).toBe(7);
  expect(passedElsewhere(course, { course: { id: 'a' }, lessons_passed: 2 })).toBe(5);
  expect(passedElsewhere(course, { course: { id: 'a' }, lessons_passed: null })).toBe(7);
  expect(passedElsewhere(course, { course: { id: 'b' }, lessons_passed: 2 })).toBe(7);
});
