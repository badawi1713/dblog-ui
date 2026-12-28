import type { GymExercise, GymSession } from './api';

const decimal = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
/** Gerakan yang tidak pernah memakai beban dibandingkan dari repetisinya. */
export const usesWeight = ({ sessions }: Pick<GymExercise, 'sessions'>) => sessions.some(({ weight }) => weight !== null);
export const valueOf = (exercise: GymExercise, session: GymSession) => (usesWeight(exercise) ? session.weight ?? 0 : session.reps);
export const formatValue = (exercise: GymExercise, session: GymSession) => `${decimal.format(valueOf(exercise, session))} ${usesWeight(exercise) ? 'kg' : 'repetisi'}`;

/** Batas atas sumbu dan garis bantunya, memakai angka bulat yang mudah dibaca. Selalu mulai dari nol. */
export function axis(max: number): { top: number; ticks: number[] } {
  const step = [1, 2, 2.5, 5, 10, 20, 25, 50, 100, 200].find((size) => max / size <= 4) ?? Math.ceil(max / 4);
  const top = Math.max(step, Math.ceil(max / step) * step);
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
}

/** Titik grafik dalam persen. Jarak mendatarnya mengikuti tanggal, jadi masa libur terlihat sebagai garis panjang. */
export function points(exercise: GymExercise) {
  const times = exercise.sessions.map(({ date }) => Date.parse(date));
  const [first, span] = [times[0]!, times.at(-1)! - times[0]!];
  const { top } = axis(Math.max(...exercise.sessions.map((session) => valueOf(exercise, session))));
  return exercise.sessions.map((session, i) => ({ session, x: span ? ((times[i]! - first) / span) * 100 : 50, y: 100 - (valueOf(exercise, session) / top) * 100 }));
}

/** Kalimat ringkas di atas grafik. */
export function progressLine(exercise: GymExercise): string {
  const [first, last] = [exercise.sessions[0]!, exercise.sessions.at(-1)!];
  if (exercise.sessions.length === 1) return `Baru sekali, ${formatValue(exercise, first)}.`;
  const [from, to] = [formatValue(exercise, first), formatValue(exercise, last)];
  const help = exercise.assisted ? 'Bantuan mesinnya' : usesWeight(exercise) ? 'Bebannya' : 'Repetisinya';
  if (from === to) return `${help} ${to}, sama seperti pertama kali.`;
  return `${help} dari ${from} jadi ${to}, dalam ${exercise.sessions.length} latihan.`;
}
