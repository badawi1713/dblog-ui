import { logoOutline } from '~/components/arrival-stamp';
import { type PassportCard, parseSkills } from './passport-card';

const WIDTH = 1080;
const HEIGHT = 1920;
const SANS = "'Nunito Variable', ui-rounded, system-ui, sans-serif";
const DISPLAY = "'Baloo 2 Variable', ui-rounded, system-ui, sans-serif";

/** Warna dan bentuk ikon diambil dari kartu di dialog, jadi gambarnya selalu sama dengan yang dilihat pengunjung. */
export interface PassportLook { frame: string; paper: string; cream: string; ink: string; stamp: string; date: string; icons: Record<'star' | 'job' | 'name' | 'leaf', string>; birth: { path: string; text: string } | null }

/** Menggambar paspor potret 9:16 dengan canvas. Tulisannya digambar sebagai teks, tidak pernah dibaca sebagai HTML. */
export async function drawPassport(card: PassportCard, photo: string | null, look: PassportLook): Promise<Blob> {
  // Huruf webfont baru diunduh saat dipakai, dan canvas tidak menunggunya.
  await Promise.all([document.fonts.load(`700 40px ${SANS}`), document.fonts.load(`700 40px ${DISPLAY}`)]);
  const picture = photo ? await loadImage(photo) : null;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const c = canvas.getContext('2d')!;
  c.imageSmoothingQuality = 'high';
  c.textBaseline = 'middle';

  const box = (x: number, y: number, w: number, h: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const faded = (alpha: number, draw: () => void) => { c.save(); c.globalAlpha *= alpha; draw(); c.restore(); };
  const icon = (path: string, x: number, y: number, size: number, stroke = false) => {
    c.save();
    c.translate(x, y);
    c.scale(size / (stroke ? 24 : 256), size / (stroke ? 24 : 256));
    if (stroke) { c.strokeStyle = look.ink; c.lineWidth = 2.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(path)); } else { c.fillStyle = look.ink; c.fill(new Path2D(path)); }
    c.restore();
  };
  /** Dikecilkan sampai muat sebaris. Kalau sudah terlalu kecil, ujungnya dipotong. */
  const text = (value: string, x: number, y: number, max: number, size: number, family = SANS, align: CanvasTextAlign = 'left') => {
    c.font = `700 ${size}px ${family}`;
    const fitted = Math.max(26, Math.min(size, (size * max) / c.measureText(value).width));
    c.font = `700 ${fitted}px ${family}`;
    let shown = value;
    while (c.measureText(shown).width > max + 1 && shown.length > 1) shown = `${[...shown.replace(/…$/, '')].slice(0, -1).join('')}…`;
    c.textAlign = align;
    c.fillStyle = look.ink;
    c.fillText(shown, x, y);
    return c.measureText(shown).width;
  };

  const rows: { path: string; value: string; big?: boolean; stroke?: boolean }[] = [];
  if (card.favorite.trim()) rows.push({ path: look.icons.star, value: card.favorite.trim() });
  if (card.job.trim()) rows.push({ path: look.icons.job, value: card.job.trim() });
  rows.push({ path: look.icons.name, value: card.name.trim(), big: true });
  if (look.birth) rows.push({ path: look.birth.path, value: look.birth.text, stroke: true });

  // Pil keahlian disusun dulu, karena jumlah barisnya menentukan tinggi kartu.
  const inner = { x: 84, w: 912 };
  c.font = `700 36px ${SANS}`;
  const pills: { name: string; x: number; line: number; w: number }[] = [];
  let x = 0;
  let line = 0;
  for (const name of parseSkills(card.skills)) {
    const w = Math.min(inner.w - 88, c.measureText(name).width + 60);
    if (x && x + w > inner.w - 88) { x = 0; line += 1; }
    pills.push({ name, x, line, w });
    x += w + 18;
  }
  const top = 118;
  // 70 di bawah data diri adalah tempat stempelnya.
  // Tanpa keahlian, stempelnya langsung bertemu kaki kartu, jadi perlu tempat lebih.
  const room = pills.length ? 70 : 128;
  const about = 650 + room;
  const skills = pills.length ? 88 + (line + 1) * 88 - 18 : 0;
  const foot = 112;
  const cardHeight = top + about + skills + foot + 24;
  const y = Math.max(90, Math.round((HEIGHT - 170 - cardHeight) / 2));

  // Pemandangan di belakang kartu.
  c.fillStyle = look.paper;
  c.fillRect(0, 0, WIDTH, HEIGHT);
  for (const [cx, cy, size] of [[170, 150, 1], [880, 70, 1.25]] as const) {
    for (const [dx, dy, r] of [[-60, 14, 40], [0, -6, 58], [62, 16, 38]] as const) { c.fillStyle = look.cream; c.beginPath(); c.arc(cx + dx * size, cy + dy * size, r * size, 0, Math.PI * 2); c.fill(); }
    box(cx - 98 * size, cy + 14 * size, 196 * size, 42 * size, 21 * size, look.cream);
  }
  faded(0.55, () => { c.fillStyle = look.frame; c.fill(new Path2D(`M0 1600Q240 1460 560 1580T1080 1520V1920H0Z`)); });
  c.fillStyle = look.frame;
  c.fill(new Path2D('M0 1760Q300 1640 620 1740T1080 1700V1920H0Z'));

  // Bingkai dan judul.
  box(60, y, 960, cardHeight, 68, look.frame);
  const heading = card.title.trim();
  const title = heading && text(heading, WIDTH / 2, y + top / 2 + 6, 560, 58, DISPLAY, 'center');
  const lines = title ? [[136, WIDTH / 2 - title / 2 - 36], [WIDTH / 2 + title / 2 + 36, 944]] as const : [[136, 944]] as const;
  faded(0.35, () => { for (const [from, to] of lines) box(from, y + top / 2 - 2, to - from, 5, 3, look.ink); });
  c.save();
  c.beginPath();
  c.roundRect(inner.x, y + top, inner.w, cardHeight - top - 24, 50);
  c.clip();
  c.fillStyle = look.cream;
  c.fillRect(inner.x, y + top, inner.w, cardHeight);
  c.fillStyle = look.paper;
  c.fillRect(inner.x, y + top, inner.w, about);
  faded(0.4, () => {
    c.translate(inner.x + inner.w - 560, y + top + about - 308);
    c.scale(2.8, 2.8);
    c.fillStyle = look.frame;
    // Satu bentuk utuh, supaya bagian yang bertumpuk tidak lebih gelap.
    const hill = new Path2D('M0 110Q60 66 120 84T200 72V110Z');
    for (const [cx, cy, r] of [[172, 68, 11], [163.5, 75, 7.5], [180.5, 75, 7.5]] as const) { hill.moveTo(cx + r, cy); hill.arc(cx, cy, r, 0, Math.PI * 2); }
    hill.rect(169, 74, 6, 14);
    c.fill(hill);
  });
  c.restore();

  // Foto.
  const px = 124;
  const pw = 376;
  const ph = 470;
  const py = y + top + (about - room - ph) / 2 + 6;
  box(px, py, pw, ph, 64, look.cream);
  c.save();
  c.beginPath();
  c.roundRect(px + 13, py + 13, pw - 26, ph - 26, 51);
  c.clip();
  c.fillStyle = look.frame;
  c.fillRect(px, py, pw, ph);
  if (picture) {
    const w = pw - 26;
    const h = ph - 26;
    const scale = Math.max(w / picture.naturalWidth, h / picture.naturalHeight);
    c.drawImage(picture, px + 13 + (w - picture.naturalWidth * scale) / 2, py + 13 + (h - picture.naturalHeight * scale) / 2, picture.naturalWidth * scale, picture.naturalHeight * scale);
  } else icon(look.icons.leaf, px + pw / 2 - 90, py + ph / 2 - 105, 180);
  c.restore();
  const badge = card.badge.trim();
  if (badge) {
    c.save();
    c.translate(px + pw / 2, py + ph - 8);
    c.rotate((-4 * Math.PI) / 180);
    box(-172, -45, 344, 90, 24, look.cream);
    box(-167, -40, 334, 80, 19, look.ink);
    box(-162, -35, 324, 70, 15, look.cream);
    icon(look.icons.leaf, -140, -20, 40);
    text(badge, -88, 2, 236, 38);
    c.restore();
  }

  // Data diri, di tengah-tengah tinggi fotonya.
  const rx = 540;
  const rw = 412;
  const rowHeight = 104;
  const greeting = card.greeting.trim();
  let ry = y + top + (about - room - rows.length * rowHeight - (greeting ? 124 : 0)) / 2;
  if (greeting) {
    c.font = `700 42px ${SANS}`;
    const w = Math.min(rw, c.measureText(greeting).width + 72);
    box(rx, ry, w, 88, 42, look.cream);
    c.save();
    c.translate(rx - 12, ry + 34);
    c.scale(2.4, 2.4);
    c.fillStyle = look.cream;
    c.fill(new Path2D('M6 0Q6 18 0 26Q13 27 22 21H26V0Z'));
    c.restore();
    text(greeting, rx + 36, ry + 46, w - 72, 42);
    ry += 124;
  }
  rows.forEach((row, index) => {
    if (index) faded(0.18, () => box(rx, ry - 2, rw, 4, 2, look.ink));
    const middle = ry + rowHeight / 2;
    icon(row.path, rx, middle - 21, 42, row.stroke);
    text(row.value, rx + 58, middle + 3, rw - 58, row.big ? 56 : 42, row.big ? DISPLAY : SANS);
    ry += rowHeight;
  });

  // Keahlian dan kaki kartu.
  for (const pill of pills) {
    const at = y + top + about + 44 + pill.line * 88;
    box(inner.x + 44 + pill.x, at, pill.w, 70, 35, look.paper);
    text(pill.name, inner.x + 44 + pill.x + 30, at + 37, pill.w - 60, 36);
  }
  const fy = y + top + about + skills;
  faded(0.3, () => { c.strokeStyle = look.ink; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.moveTo(inner.x, fy); c.lineTo(inner.x + inner.w, fy); c.stroke(); });
  faded(0.8, () => {
    const footer = card.footer.trim();
    const w = footer ? text(footer, inner.x + 44, fy + foot / 2 + 2, 620, 36) + 40 : 0;
    const count = Math.floor((inner.w - 88 - w) / 34);
    c.font = `700 36px ${SANS}`;
    c.fillStyle = look.ink;
    c.textAlign = 'right';
    for (let index = 0; index < count; index += 1) c.fillText('<', inner.x + inner.w - 44 - index * 34, fy + foot / 2 + 2);
  });

  // Stempel di samping umur atau zodiaknya. Bentuknya sama dengan components/arrival-stamp.tsx.
  c.save();
  c.translate(894, y + top + about + 16 - room);
  c.rotate((-12 * Math.PI) / 180);
  c.scale(1.72, 1.72);
  c.strokeStyle = look.stamp;
  c.fillStyle = look.stamp;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.lineWidth = 1.5;
  c.beginPath(); c.arc(0, 0, 49, 0, Math.PI * 2); c.stroke();
  c.save(); c.translate(-21, -48.5); c.scale(1.05, 1.05); c.lineWidth = 2.2; c.stroke(new Path2D(logoOutline)); c.restore();
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.font = `700 21px ${DISPLAY}`; c.fillText('ARRIVED', 0, 10);
  c.font = `700 14px ${DISPLAY}`; c.fillText(look.date, 0, 25.5);
  c.font = `700 11px ${DISPLAY}`; c.fillText('db-log', 0, 41);
  c.lineCap = 'butt'; c.lineWidth = 4; c.setLineDash([96, 3, 58, 2, 121, 4, 40, 28]); c.lineDashOffset = 14;
  c.beginPath(); c.arc(0, 0, 56, 0, Math.PI * 2); c.stroke();
  c.restore();

  return new Promise((done, fail) => { canvas.toBlob((blob) => (blob ? done(blob) : fail(new Error('Canvas kosong'))), 'image/png'); });
}

async function loadImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

/** Di HP dibuka menu Bagikan, supaya bisa langsung masuk galeri atau story. Selain itu diunduh. */
export async function savePassport(blob: Blob, name: string): Promise<'dibagikan' | 'diunduh' | 'batal'> {
  const file = new File([blob], name, { type: 'image/png' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'dibagikan';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'batal';
      // Menu Bagikan ditolak browser, jadi gambarnya diunduh saja.
    }
  }
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return 'diunduh';
}
