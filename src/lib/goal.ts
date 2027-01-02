import type { Goal } from './api';
import { formatStamp, todayInJakarta } from './format';

export const formatRupiah = (amount: number) => `Rp${amount.toLocaleString('id-ID')}`;
/** "18.000.000" atau "Rp 18000000" menjadi 18000000. Kosong menjadi null, supaya API menolaknya alih-alih menganggapnya 0. */
export const parseRupiah = (text: string) => { const digits = text.replace(/\D/g, ''); return digits ? Number(digits) : null; };
/** Dibulatkan ke bawah, jadi 100% hanya muncul kalau uangnya benar-benar cukup. */
export const goalPercent = ({ saved, price }: Pick<Goal, 'saved' | 'price'>) => Math.min(100, Math.floor((saved / price) * 100));

/** `today` adalah tanggal di Jakarta. Dihitung per hari, jadi hasilnya sama di server dan di browser. */
export function countdown({ target_at, bought }: Pick<Goal, 'target_at' | 'bought'>, today: string): string {
  if (bought) return 'Sudah terbeli';
  const days = Math.round((Date.parse(todayInJakarta(new Date(target_at))) - Date.parse(today)) / 86_400_000);
  if (days === 0) return 'Targetnya hari ini';
  return days > 0 ? `${days.toLocaleString('id-ID')} hari lagi` : `Lewat ${(-days).toLocaleString('id-ID')} hari dari target`;
}
export const formatTarget = (goal: Pick<Goal, 'target_at'>) => `${formatStamp(goal.target_at)} WIB`;

/** Isian datetime-local tidak menyimpan zona waktu. Di form ini selalu dibaca sebagai WIB, di mana pun perangkatnya. */
export const toWibInput = (iso: string) => new Date(Date.parse(iso) + 7 * 3_600_000).toISOString().slice(0, 16);
export const fromWibInput = (value: string) => (value ? `${value.slice(0, 16)}:00+07:00` : '');
