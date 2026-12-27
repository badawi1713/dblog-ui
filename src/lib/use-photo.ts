import { useEffect, useState } from 'react';
import { shrinkPhoto } from './shrink-photo';

/** Menyiapkan foto yang dipilih. Hasil foto lama diabaikan kalau pilihannya sudah berganti. */
export function usePhoto(source: File | undefined, width?: number) {
  const [result, setResult] = useState<{ source: File; ready: File; preview: string | null } | null>(null);
  useEffect(() => {
    if (!source) return setResult(null);
    let current = true;
    (async () => {
      const ready = await shrinkPhoto(source, width).catch(() => source);
      const preview = await readPreview(ready);
      if (current) setResult({ source, ready, preview });
    })();
    return () => { current = false; };
  }, [source, width]);
  return result && result.source === source ? result : { ready: null, preview: null };
}

/** Alamat data:, karena aturan keamanan website menolak blob:. Berkas yang bukan gambar tidak diberi preview. */
async function readPreview(file: File): Promise<string | null> {
  const url = await new Promise<string | null>((done) => {
    const reader = new FileReader();
    reader.onload = () => done(reader.result as string);
    reader.onerror = () => done(null);
    reader.readAsDataURL(file);
  });
  if (!url) return null;
  const image = new Image();
  image.src = url;
  return image.decode().then(() => url, () => null);
}
