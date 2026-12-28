import { describe, expect, it } from 'vitest';
import type { GymExercise, GymSession } from './api';
import { axis, points, progressLine } from './gym';

const session = (date: string, weight: number | null, reps = 10): GymSession => ({ date, slug: date, sets: 3, weight, reps });
const exercise = (sessions: GymSession[], assisted = false): GymExercise => ({ name: 'Squat', assisted, sessions, best: sessions[0]! });

describe('axis', () => {
  it.each([[45, 60, 20], [12.5, 15, 5], [80, 80, 20], [3, 3, 1], [0, 1, 1]])('memuat %s sampai %s', (max, top, step) => {
    const result = axis(max);
    expect(result.top).toBe(top);
    expect(result.ticks.slice(0, 2)).toEqual([0, step]);
    expect(result.ticks.at(-1)).toBe(top);
  });
});

it('menaruh titik menurut tanggal, bukan urutannya', () => {
  expect(points(exercise([session('2026-01-01', 20), session('2026-01-02', 40), session('2026-01-11', 80)])).map(({ x, y }) => [x, y])).toEqual([[0, 75], [10, 50], [100, 0]]);
});

it('merangkum perubahan dengan satuan yang benar', () => {
  expect(progressLine(exercise([session('2026-01-01', 20), session('2026-02-01', 42.5)]))).toBe('Bebannya dari 20 kg jadi 42,5 kg, dalam 2 latihan.');
  expect(progressLine(exercise([session('2026-01-01', 80), session('2026-02-01', 60)], true))).toBe('Bantuan mesinnya dari 80 kg jadi 60 kg, dalam 2 latihan.');
  expect(progressLine(exercise([session('2026-01-01', null, 8), session('2026-02-01', null, 15)]))).toBe('Repetisinya dari 8 repetisi jadi 15 repetisi, dalam 2 latihan.');
  expect(progressLine(exercise([session('2026-01-01', 20)]))).toBe('Baru sekali, 20 kg.');
});
