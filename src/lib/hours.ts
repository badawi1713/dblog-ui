import type { DailyHours } from './api';

export const totalMinutes = (hourly: number[] | null) => hourly?.reduce((sum, minutes) => sum + minutes, 0) ?? null;

/** Hari dengan jam yang semuanya nol dianggap tidak punya grafik. */
export const hasHours = (day: DailyHours | undefined): day is DailyHours => Boolean(day && (totalMinutes(day.coding) || totalMinutes(day.screen)));

const decimal = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
export const formatHours = (minutes: number) => (minutes === 0 ? 'nggak ada' : minutes < 60 ? `${minutes} menit` : `${decimal.format(minutes / 60)} jam`);

export function hoursSummary({ coding, screen }: DailyHours): string {
  const parts = [coding && `ngoding ${formatHours(totalMinutes(coding)!)}`, screen && `layar laptop ${formatHours(totalMinutes(screen)!)}`].filter(Boolean).join(', ');
  return parts.replace(/^./, (letter) => letter.toUpperCase());
}

/**
 * Garis halus lewat menit tiap jam, untuk bidang 24 x 60 dengan titik di tengah jamnya.
 * Kemiringannya nol di puncak dan lembah (monotone cubic), jadi lengkungannya tidak pernah melewati data aslinya.
 */
export function smoothLine(hourly: number[]): string {
  const y = hourly.map((minutes) => 60 - Math.min(60, minutes));
  const steps = y.slice(1).map((value, i) => value - y[i]!);
  const slope = (i: number) => {
    const [before, after] = [steps[i - 1] ?? 0, steps[i] ?? 0];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  };
  const n = (value: number) => Number(value.toFixed(2));
  const curves = steps.map((_, i) => `C${n(i + 0.5 + 1 / 3)} ${n(y[i]! + slope(i) / 3)} ${n(i + 1.5 - 1 / 3)} ${n(y[i + 1]! - slope(i + 1) / 3)} ${i + 1.5} ${y[i + 1]}`);
  return `M0 ${y[0]}H0.5${curves.join('')}H24`;
}

/** Pembagian hari untuk sumbu 00 sampai 23. */
export const dayParts = [
  { name: 'Malam', from: 0, to: 5, dark: true }, { name: 'Pagi', from: 5, to: 11, dark: false }, { name: 'Siang', from: 11, to: 15, dark: false },
  { name: 'Sore', from: 15, to: 18, dark: false }, { name: 'Malam', from: 18, to: 24, dark: true },
];
