import { type FormEvent, useEffect, useState } from 'react';
import { ApiError, apiFetch, type Cover } from '~/lib/api';
import { formatBytes, shrinkPhoto } from '~/lib/shrink-photo';
import { Dialog, Field } from './form';

export function ImageDialog({ open, title, file, onClose, onUploaded }: { open: boolean; title: string; file?: File | undefined; onClose: () => void; onUploaded: (image: Cover) => void }) {
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  const [picked, setPicked] = useState<File | undefined>();
  const source = file ?? picked;
  const { ready, preview } = usePhoto(open ? source : undefined);

  function close() {
    setError(null);
    setPicked(undefined);
    onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Dialog ini berada di dalam pohon React editor, jadi submit tidak boleh naik ke form editor.
    event.stopPropagation();
    if (!ready) return;
    setPending(true);
    setError(null);
    try {
      const body = new FormData(event.currentTarget);
      body.set('file', ready);
      const { data } = await apiFetch<{ data: Cover }>('/admin/media', { method: 'POST', body, signal: AbortSignal.timeout(120_000) });
      onUploaded(data);
      close();
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onClose={close} title={title}>
      <form onSubmit={submit} className="mt-5 space-y-5">
        {error && !error.details.file && <p role="alert" className="text-danger">{error.message}</p>}
        {file ? <p className="wrap-anywhere">{file.name || 'Gambar dari clipboard'}</p> : <Field label="File gambar" hint="JPEG, PNG, atau WebP. Foto besar otomatis dikecilkan, dan data lokasinya dihapus." errors={error?.details.file}>
          {(props) => <input {...props} type="file" accept="image/jpeg,image/png,image/webp" required className="field file:mr-3 file:font-bold" onChange={(e) => { setPicked(e.target.files?.[0]); setError(null); }} />}
        </Field>}
        {file && error?.details.file && <p role="alert" className="text-danger">{error.details.file.join(' ')}</p>}
        {preview && <img src={preview} alt="Preview gambar yang dipilih" className="max-h-56 w-full rounded-image bg-raised object-contain" />}
        <p role="status" className="text-sm text-muted empty:hidden">{source && (!ready ? 'Lagi menyiapkan foto…' : ready.size < source.size ? `Dikecilkan dari ${formatBytes(source.size)} jadi ${formatBytes(ready.size)}.` : '')}</p>
        <Field label="Keterangan gambar" hint="Dibacakan buat orang yang nggak bisa lihat gambarnya.">
          {(props) => <input {...props} name="alt" maxLength={300} required className="field" />}
        </Field>
        <div className="flex justify-end gap-3">
          <button type="button" className="button button-quiet" onClick={close}>Batal</button>
          <button disabled={pending || Boolean(source && !ready)} className="button button-primary">{pending ? 'Lagi diupload…' : 'Upload gambar'}</button>
        </div>
      </form>
    </Dialog>
  );
}

/** Menyiapkan foto yang dipilih. Hasil foto lama diabaikan kalau pilihannya sudah berganti. */
function usePhoto(source: File | undefined) {
  const [result, setResult] = useState<{ source: File; ready: File; preview: string | null } | null>(null);
  useEffect(() => {
    if (!source) return setResult(null);
    let current = true;
    (async () => {
      const ready = await shrinkPhoto(source).catch(() => source);
      const preview = await readPreview(ready);
      if (current) setResult({ source, ready, preview });
    })();
    return () => { current = false; };
  }, [source]);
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
