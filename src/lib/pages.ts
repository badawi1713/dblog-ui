/** Nomor yang ditampilkan: halaman pertama, terakhir, dan tetangga halaman ini. Null berarti ada nomor yang dilewati. */
export function pageNumbers(page: number, last: number): (number | null)[] {
  const shown = [...new Set([1, page - 1, page, page + 1, last])].filter((n) => n >= 1 && n <= last).toSorted((a, b) => a - b);
  return shown.flatMap((n, i) => {
    const gap = i === 0 ? 1 : n - shown[i - 1]!;
    // Kalau yang dilewati cuma satu, nomornya ditulis saja.
    return gap === 2 ? [n - 1, n] : gap > 2 ? [null, n] : [n];
  });
}
