import type { DailyHours } from './api';

export const totalMinutes = (hourly: number[] | null) => hourly?.reduce((sum, minutes) => sum + minutes, 0) ?? null;

/** Batas atas sumbu: kelipatan tiga jam, supaya garis bantunya angka bulat. */
export const axisHours = (days: DailyHours[]) =>
  Math.max(3, Math.ceil(Math.max(0, ...days.flatMap((day) => [totalMinutes(day.coding) ?? 0, totalMinutes(day.screen) ?? 0])) / 180) * 3);

const decimal = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
export const formatHours = (minutes: number | null) => (minutes === null ? 'belum tercatat' : minutes === 0 ? 'nggak ada' : minutes < 60 ? `${minutes} menit` : `${decimal.format(minutes / 60)} jam`);

/** Pembagian hari untuk sumbu 00 sampai 23. */
export const dayParts = [
  { name: 'Malam', from: 0, to: 5, dark: true }, { name: 'Pagi', from: 5, to: 11, dark: false }, { name: 'Siang', from: 11, to: 15, dark: false },
  { name: 'Sore', from: 15, to: 18, dark: false }, { name: 'Malam', from: 18, to: 24, dark: true },
];
