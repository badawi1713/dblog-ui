import { type FormEvent, useState } from 'react';
import { ApiError, apiFetch, type Cover } from '~/lib/api';
import type { Crop } from '~/lib/crop';
import { cropPhoto, formatBytes } from '~/lib/shrink-photo';
import { usePhoto } from '~/lib/use-photo';
import { Dialog, Field } from './form';
import { PhotoCrop } from './photo-crop';

export function ImageDialog({ open, title, file, onClose, onUploaded }: { open: boolean; title: string; file?: File | undefined; onClose: () => void; onUploaded: (image: Cover) => void }) {
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  const [picked, setPicked] = useState<File | undefined>();
  const [crop, setCrop] = useState<Crop | null>(null);
  const source = file ?? picked;
  const { ready, preview } = usePhoto(open ? source : undefined);

  function close() {
    setError(null);
    setPicked(undefined);
    setCrop(null);
    onClose();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Dialog ini berada di dalam pohon React editor, jadi submit tidak boleh naik ke form editor.
    event.stopPropagation();
    if (!ready || !source) return;
    setPending(true);
    setError(null);
    try {
      const body = new FormData(event.currentTarget);
      body.set('file', crop ? await cropPhoto(source, crop).catch(() => { throw new ApiError(0, 'Fotonya gagal dipotong. Coba pilih ulang, atau pakai rasio Asli.'); }) : ready);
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
          {(props) => <input {...props} type="file" accept="image/jpeg,image/png,image/webp" required className="field file:mr-3 file:font-bold" onChange={(e) => { setPicked(e.target.files?.[0]); setCrop(null); setError(null); }} />}
        </Field>}
        {file && error?.details.file && <p role="alert" className="text-danger">{error.details.file.join(' ')}</p>}
        {preview && <PhotoCrop key={preview} src={preview} crop={crop} onChange={setCrop} />}
        <p role="status" className="text-sm text-muted empty:hidden">{crop ? 'Cuma bagian di dalam bingkai yang diupload.' : source && (!ready ? 'Lagi menyiapkan foto…' : ready.size < source.size ? `Dikecilkan dari ${formatBytes(source.size)} jadi ${formatBytes(ready.size)}.` : '')}</p>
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
