import { ChatCircleTextIcon } from '@phosphor-icons/react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { ApiError, apiFetch } from '~/lib/api';
import { Dialog, Field, focusInvalid } from './form';

const MAX = 1000;

/** Tombol dan dialog kritik dan saran. Isinya hanya dibaca admin, dan server tidak menyimpan alamat IP pengirimnya. */
export function Feedback() {
  const [open, setOpen] = useState(false);
  // Disimpan di sini, supaya tulisannya masih ada kalau dialognya tidak sengaja tertutup.
  const [body, setBody] = useState('');
  const [website, setWebsite] = useState('');
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (error) focusInvalid(form.current); }, [error]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await apiFetch('/feedback', { method: 'POST', body: JSON.stringify({ body, website }) });
      setBody('');
      setSent(true);
    } catch (e) {
      setError(e instanceof ApiError ? e : new ApiError(0, 'Belum terkirim. Coba lagi, ya.'));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" className="button button-quiet px-4" onClick={() => { setSent(false); setError(null); setOpen(true); }}><ChatCircleTextIcon aria-hidden size={24} weight="bold" />Kritik dan Saran</button>
      <Dialog open={open} onClose={() => setOpen(false)} title={sent ? 'Makasih, ya!' : 'Kritik dan Saran'}>
        {sent ? (
          <>
            <p role="status" className="mt-3">Pesanmu sudah masuk, nanti aku baca.</p>
            <div className="mt-6 flex justify-end"><button type="button" ref={(button) => button?.focus()} className="button button-primary" onClick={() => setOpen(false)}>Tutup</button></div>
          </>
        ) : (
          <form ref={form} onSubmit={submit} noValidate className="mt-3 space-y-5">
            <p>Ada yang error, bikin bingung, atau pengen kamu lihat di website ini? Tulis aja.</p>
            <div>
              <Field label="Pesan" errors={error?.details.body}>{(props) => <textarea {...props} value={body} onChange={(e) => setBody(e.target.value)} rows={5} maxLength={MAX} className="field resize-y" />}</Field>
              <p className="mt-2 text-right text-sm text-muted tabular-nums">{body.length.toLocaleString('id-ID')} dari {MAX.toLocaleString('id-ID')} karakter</p>
            </div>
            {/* Jebakan bot. Tidak terlihat, tidak bisa difokus, dan tidak dibacakan. */}
            <div aria-hidden className="absolute -left-[9999px]"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label></div>
            <p className="text-sm text-muted">Cuma aku yang baca, dan nggak tampil di papan. Pesannya anonim: aku nggak menyimpan nama atau alamat IP kamu. Kalau mau dibalas, tulis kontakmu di pesannya.</p>
            {error && !error.details.body && <p role="alert" className="text-danger">{error.message}</p>}
            <div className="flex justify-end gap-3">
              <button type="button" className="button button-quiet" onClick={() => setOpen(false)}>Batal</button>
              <button disabled={pending} className="button button-primary">{pending ? 'Mengirim…' : 'Kirim Pesan'}</button>
            </div>
          </form>
        )}
      </Dialog>
    </>
  );
}
