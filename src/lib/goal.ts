import type { Goal } from './api';
import { formatDay, formatStamp, todayInJakarta } from './format';

export const formatRupiah = (amount: number) => `Rp${amount.toLocaleString('id-ID')}`;
/** "18.000.000" atau "Rp 18000000" menjadi 18000000. Kosong menjadi null, supaya API menolaknya alih-alih menganggapnya 0. */
export const parseRupiah = (text: string) => { const digits = text.replace(/\D/g, ''); return digits ? Number(digits) : null; };
/** Dibulatkan ke bawah, jadi 100% hanya muncul kalau uangnya benar-benar cukup. */
export const goalPercent = ({ saved, price }: Pick<Goal, 'saved' | 'price'>) => Math.min(100, Math.floor((saved / price) * 100));

const daysLeft = (target_at: string, today: string) => Math.round((Date.parse(todayInJakarta(new Date(target_at))) - Date.parse(today)) / 86_400_000);

/** `today` adalah tanggal di Jakarta. Dihitung per hari, jadi hasilnya sama di server dan di browser. */
export function countdown({ target_at, bought }: Pick<Goal, 'target_at' | 'bought'>, today: string): string {
  if (bought) return 'Sudah terbeli';
  const days = daysLeft(target_at, today);
  if (days === 0) return 'Targetnya hari ini';
  return days > 0 ? `${days.toLocaleString('id-ID')} hari lagi` : `Lewat ${(-days).toLocaleString('id-ID')} hari dari target`;
}

const PERIODS = [{ unit: 'hari', days: 1 }, { unit: 'minggu', days: 7 }, { unit: 'bulan', days: 30 }] as const;
/** Saran jumlah tabungan supaya sampai tepat waktu. Dibulatkan ke atas ke ribuan, jadi totalnya tidak pernah kurang. */
export function savingTip({ price, saved, target_at, bought }: Pick<Goal, 'price' | 'saved' | 'target_at' | 'bought'>, today: string): { text: string; amounts: { unit: string; amount: number }[] } | null {
  if (bought) return null;
  const short = price - saved;
  if (short <= 0) return { text: 'Uangnya sudah cukup, tinggal beli!', amounts: [] };
  const days = daysLeft(target_at, today);
  if (days <= 0) return { text: `Masih kurang ${formatRupiah(short)}.`, amounts: [] };
  // Periode yang lebih panjang dari sisa waktunya tidak berguna.
  return {
    text: `Kurang ${formatRupiah(short)} lagi. Biar sampai tepat waktu, sisihkan salah satu:`,
    amounts: PERIODS.filter((period) => period.days <= days).map((period) => ({ unit: period.unit, amount: Math.min(short, Math.ceil((short * period.days) / days / 1000) * 1000) })),
  };
}

export const depositText = ({ deposits, last_saved_on }: Pick<Goal, 'deposits' | 'last_saved_on'>) => `Sudah ${deposits.toLocaleString('id-ID')} kali nabung${last_saved_on ? `, terakhir ${formatDay(last_saved_on)}` : ''}`;

/** Nama situsnya saja, supaya pengunjung tahu link-nya menuju ke mana. */
export const shopOf = (url: string) => new URL(url).hostname.replace(/^www\./, '');

export const formatTarget = (goal: Pick<Goal, 'target_at'>) => `${formatStamp(goal.target_at)} WIB`;

/** Isian datetime-local tidak menyimpan zona waktu. Di form ini selalu dibaca sebagai WIB, di mana pun perangkatnya. */
export const toWibInput = (iso: string) => new Date(Date.parse(iso) + 7 * 3_600_000).toISOString().slice(0, 16);
export const fromWibInput = (value: string) => (value ? `${value.slice(0, 16)}:00+07:00` : '');
