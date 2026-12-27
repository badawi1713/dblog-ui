import { type FormEvent, useState } from 'react';
import { ApiError, apiFetch, type Cover } from '~/lib/api';
import { Dialog, Field } from './form';

export function ImageDialog({ open, title, file, onClose, onUploaded }: { open: boolean; title: string; file?: File | undefined; onClose: () => void; onUploaded: (image: Cover) => void }) {
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Dialog ini berada di dalam pohon React editor, jadi submit tidak boleh naik ke form editor.
    event.stopPropagation();
    setPending(true);
    setError(null);
    try {
      const body = new FormData(event.currentTarget);
      if (file) body.set('file', file);
      const { data } = await apiFetch<{ data: Cover }>('/admin/media', { method: 'POST', body, signal: AbortSignal.timeout(120_000) });
      onUploaded(data);
      onClose();
    } catch (e) {
      setError(e as ApiError);
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onClose={() => { setError(null); onClose(); }} title={title}>
      <form onSubmit={submit} className="mt-5 space-y-5">
        {error && !error.details.file && <p role="alert" className="text-danger">{error.message}</p>}
        {file ? <p className="wrap-anywhere">{file.name || 'Gambar dari clipboard'}</p> : <Field label="File gambar" hint="JPEG, PNG, atau WebP, maksimal 10 MB. Data lokasi di foto otomatis dihapus." errors={error?.details.file}>
          {(props) => <input {...props} name="file" type="file" accept="image/jpeg,image/png,image/webp" required className="field file:mr-3 file:font-bold" />}
        </Field>}
        {file && error?.details.file && <p role="alert" className="text-danger">{error.details.file.join(' ')}</p>}
        <Field label="Keterangan gambar" hint="Dibacakan buat orang yang nggak bisa lihat gambarnya.">
          {(props) => <input {...props} name="alt" maxLength={300} required className="field" />}
        </Field>
        <div className="flex justify-end gap-3">
          <button type="button" className="button button-quiet" onClick={onClose}>Batal</button>
          <button disabled={pending} className="button button-primary">{pending ? 'Lagi diupload…' : 'Upload gambar'}</button>
        </div>
      </form>
    </Dialog>
  );
}
