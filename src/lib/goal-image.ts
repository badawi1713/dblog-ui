import { type Goal, mediaUrl } from './api';
import { countdown, formatRupiah, formatTarget, goalPercent } from './goal';
import { loadImage } from './save-image';

const WIDTH = 1080;
const HEIGHT = 1920;
const SANS = "'Nunito Variable', ui-rounded, system-ui, sans-serif";
const DISPLAY = "'Baloo 2 Variable', ui-rounded, system-ui, sans-serif";
const EDGE = 130;
const INNER = WIDTH - EDGE * 2;

/** Warnanya dibaca dari elemen contoh di dialog, jadi tetap satu sumber dengan styles.css. */
export const goalColors = { back: 'bg-tile-peach', hill: 'bg-tile-coral', card: 'bg-note-peach', tape: 'bg-tile-teal', ink: 'bg-tile-ink' } as const;
export type GoalColor = keyof typeof goalColors;

/** Menggambar satu target sebagai kartu 9:16. Tulisannya digambar sebagai teks, tidak pernah dibaca sebagai HTML. */
export async function drawGoal(canvas: HTMLCanvasElement, goal: Goal, today: string, color: (name: GoalColor) => string): Promise<void> {
  // Huruf webfont baru diunduh saat dipakai, dan canvas tidak menunggunya.
  const [picture] = await Promise.all([
    goal.cover ? loadImage(mediaUrl(goal.cover.id)).catch(() => null) : null,
    document.fonts.load(`700 40px ${SANS}`), document.fonts.load(`700 40px ${DISPLAY}`),
  ]);
  const ink = color('ink');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const c = canvas.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  c.textBaseline = 'alphabetic';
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

  font(84, DISPLAY);
  const name = wrap(goal.name, INNER);
  const photo = picture ? 700 : 0;
  const cardHeight = 190 + (photo && photo + 50) + name.length * 92 + 480;
  const top = (HEIGHT - 120 - cardHeight) / 2;

  c.fillStyle = color('back');
  c.fillRect(0, 0, WIDTH, HEIGHT);
  c.fillStyle = color('hill');
  c.fill(new Path2D('M0 1700Q300 1580 620 1680T1080 1640V1920H0Z'));
  box(70, top, WIDTH - 140, cardHeight, 56, color('card'));
  c.save();
  c.translate(WIDTH / 2, top);
  c.rotate((-2 * Math.PI) / 180);
  box(-130, -38, 260, 76, 6, color('tape'));
  c.restore();

  let y = top + 130;
  text('Target Beli', EDGE, y, INNER, 46);
  y += 50;
  if (picture) {
    c.save();
    c.beginPath();
    c.roundRect(EDGE, y, INNER, photo, 40);
    c.clip();
    const scale = Math.max(INNER / picture.naturalWidth, photo / picture.naturalHeight);
    c.drawImage(picture, EDGE + (INNER - picture.naturalWidth * scale) / 2, y + (photo - picture.naturalHeight * scale) / 2, picture.naturalWidth * scale, picture.naturalHeight * scale);
    c.restore();
    y += photo + 50;
  }
  for (const line of name) { y += 76; text(line, EDGE, y, INNER, 84, DISPLAY); y += 16; }
  y += 44;
  c.save();
  c.beginPath();
  c.roundRect(EDGE, y, INNER, 44, 22);
  c.clip();
  c.globalAlpha = 0.2;
  c.fillStyle = ink;
  c.fillRect(EDGE, y, INNER, 44);
  c.globalAlpha = 1;
  c.fillRect(EDGE, y, (INNER * goalPercent(goal)) / 100, 44);
  c.restore();
  y += 130;
  text(formatRupiah(goal.saved), EDGE, y, INNER - 230, 72, DISPLAY);
  text(`${goalPercent(goal)}%`, WIDTH - EDGE, y, 210, 72, DISPLAY, 'right');
  text(`dari ${formatRupiah(goal.price)}`, EDGE, y + 62, INNER, 42);
  text(countdown(goal, today), EDGE, y + 160, INNER, 48);
  text(formatTarget(goal), EDGE, y + 218, INNER, 38);
  text(location.host, WIDTH / 2, HEIGHT - 80, INNER, 44, DISPLAY, 'center');
}
