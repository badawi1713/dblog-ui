import { type FormEvent, useState } from 'react';
import { ApiError, apiFetch, type Cover } from '~/lib/api';
import { Dialog, Field } from './form';

export function ImageDialog({ open, title, onClose, onUploaded }: { open: boolean; title: string; onClose: () => void; onUploaded: (image: Cover) => void }) {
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
        <Field label="Berkas gambar" hint="JPEG, PNG, atau WebP, paling besar 10 MB. Data lokasi foto dihapus." errors={error?.details.file}>
          {(props) => <input {...props} name="file" type="file" accept="image/jpeg,image/png,image/webp" required className="field file:mr-3 file:font-medium" />}
        </Field>
        <Field label="Keterangan gambar" hint="Dibacakan untuk orang yang tidak bisa melihat gambarnya.">
          {(props) => <input {...props} name="alt" maxLength={300} required className="field" />}
        </Field>
        <div className="flex justify-end gap-3">
          <button type="button" className="button button-quiet" onClick={onClose}>Batal</button>
          <button disabled={pending} className="button button-primary">{pending ? 'Mengunggah...' : 'Unggah gambar'}</button>
        </div>
      </form>
    </Dialog>
  );
}
