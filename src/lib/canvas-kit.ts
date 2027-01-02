/** Ukuran story, 9:16. */
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const SANS = "'Nunito Variable', ui-rounded, system-ui, sans-serif";
export const DISPLAY = "'Baloo 2 Variable', ui-rounded, system-ui, sans-serif";

/** Huruf webfont baru diunduh saat dipakai, dan canvas tidak menunggunya. */
export const loadFonts = () => Promise.all([document.fonts.load(`700 40px ${SANS}`), document.fonts.load(`700 40px ${DISPLAY}`)]);

/** Alat gambar yang dipakai semua kartu. Tulisannya digambar sebagai teks, tidak pernah dibaca sebagai HTML. */
export function canvasKit(c: CanvasRenderingContext2D, ink: string) {
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const font = (size: number, family: string) => { c.font = `700 ${size}px ${family}`; };
  /** Dikecilkan sampai muat sebaris. */
  const text = (value: string, x: number, y: number, max: number, size: number, family = SANS, align: CanvasTextAlign = 'left') => {
    font(size, family);
    font(Math.min(size, (size * max) / c.measureText(value).width), family);
    c.textAlign = align;
    c.fillStyle = ink;
    c.fillText(value, x, y);
  };
  /** Nama dipotong per kata, paling banyak dua baris. Kata yang lebih lebar dari kartu dipotong per huruf. */
  const wrap = (value: string, max: number) => {
    const fits = (line: string) => c.measureText(line).width <= max;
    const lines = [''];
    for (const word of value.split(/\s+/)) {
      const joined = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
      if (fits(joined)) { lines[lines.length - 1] = joined; continue; }
      if (lines.at(-1)) lines.push('');
      for (const letter of word) {
        if (!fits(lines.at(-1)! + letter)) lines.push('');
        lines[lines.length - 1] += letter;
      }
    }
    if (lines.length <= 2) return lines;
    let last = lines[1]!;
    while (last && !fits(`${last}…`)) last = [...last].slice(0, -1).join('');
    return [lines[0]!, `${last.trimEnd()}…`];
  };
  return { box, font, text, wrap };
}
