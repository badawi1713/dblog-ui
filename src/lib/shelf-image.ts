import { mediaUrl, type ShelfBook, type ShelfYear } from './api';
import { formatDuration } from './book';
import { canvasKit, DISPLAY, HEIGHT, loadFonts, WIDTH } from './canvas-kit';
import { loadImage } from './save-image';

const EDGE = 130;
const INNER = WIDTH - EDGE * 2;
const COLUMNS = 3;
const SHOWN = 6;
const GAP = 40;
const BOOK_WIDTH = (INNER - GAP * (COLUMNS - 1)) / COLUMNS;
const BOOK_HEIGHT = BOOK_WIDTH * 1.5;
const ROW = BOOK_HEIGHT + 90;

/** Buku tanpa sampul memakai warna ini bergiliran, sama di halaman dan di gambar. */
export const spines = ['bg-tile-coral', 'bg-tile-teal', 'bg-tile-yellow', 'bg-tile-sky', 'bg-tile-pink'] as const;
export const shelfColors = { back: 'bg-tile-lilac', hill: 'bg-tile-periwinkle', card: 'bg-note-lilac', tape: 'bg-tile-yellow', ink: 'bg-tile-ink', wood: 'bg-wood-frame', ...Object.fromEntries(spines.map((name, i) => [`buku${i}`, name])) } as Record<ShelfColor, string>;
export type ShelfColor = 'back' | 'hill' | 'card' | 'tape' | 'ink' | 'wood' | `buku${number}`;

/** Rak satu tahun sebagai kartu 9:16. Kalau bukunya lebih dari enam, sisanya ditulis sebagai jumlah. */
export async function drawShelf(canvas: HTMLCanvasElement, shelf: ShelfYear, color: (name: ShelfColor) => string): Promise<void> {
  const shown = shelf.books.slice(0, SHOWN);
  const more = shelf.books.length - shown.length;
  const [pictures] = await Promise.all([
    Promise.all(shown.map(({ cover }) => (cover ? loadImage(mediaUrl(cover.id)).catch(() => null) : null))),
    loadFonts(),
  ]);
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const c = canvas.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  c.textBaseline = 'alphabetic';
  const { box, font, text, wrap } = canvasKit(c, color('ink'));

  const facts = [`${shelf.books.length.toLocaleString('id-ID')} buku${shelf.finished > 0 ? `, ${shelf.finished.toLocaleString('id-ID')} selesai` : ''}`, `${shelf.pages.toLocaleString('id-ID')} halaman`, ...(shelf.minutes > 0 ? [`${formatDuration(shelf.minutes)} membaca`] : [])];
  const rows = Math.ceil(shown.length / COLUMNS);
  const cardHeight = 230 + facts.length * 84 + 50 + rows * ROW + (more > 0 ? 60 : 0) + 40;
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

  let y = top + 160;
  text(`Rak Buku ${shelf.year}`, EDGE, y, INNER, 96, DISPLAY);
  y += 20;
  for (const fact of facts) { y += 84; text(fact, EDGE, y, INNER, 62, DISPLAY); }
  y += 60;

  const drawBook = (book: ShelfBook, picture: HTMLImageElement | null, index: number, x: number, floor: number) => {
    const scale = picture ? Math.min(BOOK_WIDTH / picture.naturalWidth, BOOK_HEIGHT / picture.naturalHeight) : 0;
    const [width, height] = picture ? [picture.naturalWidth * scale, picture.naturalHeight * scale] : [BOOK_WIDTH, BOOK_HEIGHT];
    const left = x + (BOOK_WIDTH - width) / 2;
    c.save();
    c.beginPath();
    c.roundRect(left, floor - height, width, height, 12);
    c.clip();
    if (picture) c.drawImage(picture, left, floor - height, width, height);
    else {
      box(left, floor - height, width, height, 0, color(`buku${index % spines.length}`));
      font(34, DISPLAY);
      wrap(book.title, width - 48).forEach((line, i) => text(line, left + 24, floor - height + 70 + i * 42, width - 48, 34, DISPLAY));
    }
    c.restore();
  };
  for (let row = 0; row < rows; row++) {
    const floor = y + BOOK_HEIGHT;
    for (let column = 0; column < COLUMNS; column++) {
      const index = row * COLUMNS + column;
      const book = shown[index];
      if (book) drawBook(book, pictures[index] ?? null, index, EDGE + column * (BOOK_WIDTH + GAP), floor);
    }
    box(EDGE - 30, floor, INNER + 60, 26, 8, color('wood'));
    y += ROW;
  }
  if (more > 0) text(`dan ${more.toLocaleString('id-ID')} buku lagi`, EDGE, y + 10, INNER, 42);
  text(location.host, WIDTH / 2, HEIGHT - 80, INNER, 44, DISPLAY, 'center');
}
