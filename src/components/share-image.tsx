import { DownloadSimpleIcon } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { saveImage } from '~/lib/save-image';
import { play } from '~/lib/sound';
import { ShareButton } from './share-button';

const done = { dibagikan: 'Gambarnya sudah jadi.', diunduh: 'Gambarnya sudah jadi. Cek folder unduhanmu, ya.', batal: '' };

/** Isi dialog berbagi: gambar 9:16 yang bisa disimpan, dan link-nya. Warna canvas dibaca dari elemen contoh, karena Tailwind tidak selalu menulis variabelnya. */
export function ShareImage<Color extends string>({ colors, draw, drawKey, label, fileName, title, query }: {
  colors: Record<Color, string>; draw: (canvas: HTMLCanvasElement, color: (name: Color) => string) => Promise<void>;
  /** Digambar ulang hanya kalau nilai ini berubah. */
  drawKey: string; label: string; fileName: string; title: string; query: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const swatches = useRef<HTMLSpanElement>(null);
  const [state, setState] = useState<'menggambar' | 'siap' | 'gagal'>('menggambar');
  const [status, setStatus] = useState('');
  useEffect(() => {
    const color = (name: Color) => getComputedStyle(swatches.current!.querySelector(`[data-color=${name}]`)!).backgroundColor;
    draw(canvas.current!, color).then(() => setState('siap'), () => setState('gagal'));
  }, [drawKey]);

  async function save() {
    setStatus('');
    const image = await new Promise<Blob | null>((ready) => { canvas.current!.toBlob(ready, 'image/png'); });
    if (!image) return setState('gagal');
    void play('jepret');
    setStatus(done[await saveImage(image, fileName)]);
  }

  return (
    <div className="mt-3">
      <span ref={swatches} hidden>{Object.entries<string>(colors).map(([name, className]) => <span key={name} data-color={name} className={className} />)}</span>
      <canvas ref={canvas} width={1080} height={1920} role="img" aria-label={label} className="mx-auto aspect-9/16 h-auto max-h-[52dvh] rounded-image border-2 border-line" />
      <div className="mt-5 flex flex-wrap items-start justify-center gap-3">
        <button type="button" disabled={state !== 'siap'} onClick={save} className="button button-primary"><DownloadSimpleIcon aria-hidden size={20} weight="bold" />{state === 'menggambar' ? 'Menggambar…' : 'Simpan Gambar'}</button>
        <ShareButton title={title} query={query} label="Bagikan Link" />
      </div>
      <p role="status" className="mt-3 text-center text-sm empty:hidden">{status}</p>
      {state === 'gagal' && <p role="alert" className="mt-3 text-center text-danger">Gambarnya belum jadi. Tutup lalu coba lagi, ya.</p>}
    </div>
  );
}
