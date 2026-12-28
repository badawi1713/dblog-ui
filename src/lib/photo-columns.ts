/** Potongan paling banyak di satu sisi foto. Lewat dari ini lebih baik ujung kolomnya tidak rata. */
const MAX_CROP = 0.2;

/**
 * Masonry dua kolom. `ratios` adalah tinggi dibagi lebar. Tiap foto masuk ke kolom yang lebih pendek, lalu tinggi
 * fotonya disesuaikan sedikit supaya kedua kolom berakhir rata. `null` kalau penyesuaiannya memotong terlalu banyak.
 */
export function photoColumns(ratios: number[]): { columns: [number[], number[]]; heights: number[] | null } {
  const columns: [number[], number[]] = [[], []];
  const totals: [number, number] = [0, 0];
  ratios.forEach((ratio, i) => {
    // Selisih kecil karena pembulatan ukuran foto tidak boleh mengubah urutan kiri lalu kanan.
    const side = totals[1] < totals[0] - 0.02 ? 1 : 0;
    columns[side].push(i);
    totals[side] += ratio;
  });
  const target = (totals[0] + totals[1]) / 2;
  const scale = totals.map((total) => target / total);
  if (scale.some((s) => 1 - Math.min(s, 1 / s) > MAX_CROP + 1e-9)) return { columns, heights: null };
  return { columns, heights: ratios.map((ratio, i) => ratio * scale[columns[0].includes(i) ? 0 : 1]!) };
}
