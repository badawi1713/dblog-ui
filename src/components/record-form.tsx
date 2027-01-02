import { useBlocker } from '@tanstack/react-router';
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { type ApiError, apiFetch, type Cover, mediaSrcSet, mediaUrl } from '~/lib/api';
import { Dialog } from './form';
import { type Stamped, Stamps } from './stamps';
import { ImageDialog } from './image-dialog';

const KEEP_ALIVE_MS = 5 * 60_000;

/** Aturan yang sama untuk semua form admin: simpan, bentrok versi, sesi habis, dan perubahan yang belum disimpan. */
export function useRecordForm<F extends object, R extends Stamped>({ initial, record, justCreated = false, save, onCreated, onSaved, remove }: {
  initial: F; record: R | null; justCreated?: boolean;
  save: (form: F, saved: R | null) => Promise<R>; onCreated?: (saved: R) => Promise<void>; onSaved?: (saved: R) => Promise<void>; remove?: (saved: R) => Promise<void>;
}) {
  const [form, setForm] = useState(initial);
  const [saved, setSaved] = useState(record);
  const [error, setError] = useState<ApiError | null>(null);
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState(justCreated ? 'Tersimpan.' : '');
  const baseline = useRef(JSON.stringify(form));
  const typed = useRef(false);

  // Setelah data baru tersimpan, halamannya pindah ke alamat editnya dan form ini dipasang ulang.
  // Ketikan di sela itu akan hilang, jadi formnya dikunci sejak dikirim.
  const frozen = Boolean(onCreated) && !record && (pending || Boolean(saved));
  const focused = useRef<Element | null>(null);
  useEffect(() => {
    // Kalau gagal disimpan, keyboard kembali ke tempatnya semula.
    if (!frozen && focused.current instanceof HTMLElement) focused.current.focus();
  }, [frozen]);

  const isDirty = () => JSON.stringify(form) !== baseline.current;
  const leaving = useBlocker({
    shouldBlockFn: ({ current, next }) => current.pathname !== next.pathname && isDirty(),
    enableBeforeUnload: isDirty,
    withResolver: true,
  });

  // Sesi habis setelah 30 menit tanpa permintaan. Selama masih mengetik, sesinya diperpanjang.
  useEffect(() => {
    const timer = setInterval(() => {
      if (typed.current) apiFetch('/auth/me').catch(() => undefined);
      typed.current = false;
    }, KEEP_ALIVE_MS);
    return () => clearInterval(timer);
  }, []);

  function set<K extends keyof F>(key: K, value: F[K]) {
    typed.current = true;
    setNotice('');
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function run(work: () => Promise<void>) {
    setPending(true);
    setError(null);
    try {
      await work();
      return true;
    } catch (e) {
      setError(e as ApiError);
      return false;
    } finally {
      setPending(false);
    }
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    focused.current = document.activeElement;
    const sent = JSON.stringify(form);
    await run(async () => {
      const data = await save(form, saved);
      baseline.current = sent;
      setSaved(data);
      setNotice('Tersimpan.');
      if (!saved) await onCreated?.(data);
      await onSaved?.(data);
    });
  }

  return { form, set, saved, error, pending, frozen, notice, submit, leaving, details: error?.details ?? {}, remove: () => run(() => remove!(saved!)) };
}

export type RecordForm = Pick<ReturnType<typeof useRecordForm<object, Stamped>>, 'saved' | 'error' | 'pending' | 'notice' | 'remove'> & { leaving: ReturnType<typeof useRecordForm<object, Stamped>>['leaving'] };

export function SaveBar({ record, publicUrl, deleting, inDialog = false }: { record: RecordForm; inDialog?: boolean; publicUrl?: string | false | undefined; deleting?: { button: string; title: string; text: string } }) {
  const [asking, setAsking] = useState(false);
  const { saved, error, pending, notice, leaving } = record;
  return (
    <>
      {saved && !inDialog && <Stamps record={saved} className="lg:col-span-2" />}
      <div className={`flex flex-wrap items-center gap-x-2 gap-y-3 border-t-2 border-line bg-paper sm:gap-x-3 ${inDialog ? 'shrink-0 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:px-6' : 'save-bar sticky bottom-0 z-10 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] lg:col-span-2'}`}>
        <button disabled={pending} className="button button-primary">{pending ? 'Menyimpan…' : 'Simpan'}</button>
        {publicUrl && <a href={publicUrl} target="_blank" rel="noopener" className="button button-quiet px-4">Buka di Website</a>}
        {deleting && Boolean(saved) && <button type="button" onClick={() => setAsking(true)} className="button px-3 text-danger hover:bg-raised">Hapus</button>}
        <p role="status" className="text-muted">{notice}</p>
        {error && <p role="alert" className="basis-full text-danger"><SaveError error={error} /></p>}
      </div>
      {deleting && (
        <Dialog open={asking} onClose={() => setAsking(false)} title={deleting.title}>
          <p className="mt-3 text-muted">{deleting.text}</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" className="button button-quiet" onClick={() => setAsking(false)}>Batal</button>
            <button type="button" disabled={pending} className="button border-2 border-danger text-danger hover:bg-raised" onClick={async () => { if (!(await record.remove())) setAsking(false); }}>{deleting.button}</button>
          </div>
        </Dialog>
      )}
      <Dialog open={leaving.status === 'blocked'} onClose={() => leaving.reset?.()} title="Belum disimpan, nih">
        <p className="mt-3 text-muted">Kalau keluar sekarang, perubahan terakhirmu hilang.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" className="button button-quiet" onClick={() => leaving.proceed?.()}>Keluar tanpa simpan</button>
          <button type="button" className="button button-primary" onClick={() => leaving.reset?.()}>Lanjut edit</button>
        </div>
      </Dialog>
    </>
  );
}

function SaveError({ error }: { error: ApiError }) {
  if (error.status === 401) {
    return <>Login-mu sudah habis waktunya, tapi tulisanmu masih ada di sini. <a href="/admin/masuk" target="_blank" rel="noopener" className="link">Masuk lagi di tab baru</a>, lalu simpan ulang.</>;
  }
  if (error.status === 409) return <>Ini sudah diubah dari tab atau perangkat lain. Salin dulu tulisanmu, muat ulang halamannya, lalu gabungkan.</>;
  // Alasan yang tidak terkait satu isian, misalnya kategori yang masih dipakai.
  return <>{error.details.delete?.join(' ') ?? error.message}</>;
}

/** Dipasang di luar <form>, karena memuat form unggah sendiri. */
export function usePicture(title: string, onPick: (image: Cover) => void): { open: () => void; dialog: ReactNode } {
  const [open, setOpen] = useState(false);
  return { open: () => setOpen(true), dialog: <ImageDialog open={open} title={title} onClose={() => setOpen(false)} onUploaded={onPick} /> };
}

export function PictureField({ label, noun, value, errors, onOpen, onClear, small = false }: { /** Untuk gambar tegak seperti sampul buku, supaya tidak memenuhi dialog. */ small?: boolean; label: string; noun: string; value: Cover | null; errors?: string[] | undefined; onOpen: () => void; onClear: () => void }) {
  return (
    <div>
      <p className="mb-1.5 font-bold">{label}</p>
      {value && <img src={mediaUrl(value.id)} srcSet={mediaSrcSet(value)} sizes={small ? '144px' : '(min-width: 64rem) 400px, 100vw'} alt={value.alt} width={value.width} height={value.height} className={`mb-3 h-auto rounded-image ${small ? 'w-36' : 'w-full'}`} />}
      <div className="flex flex-wrap gap-3">
        <button type="button" className="button button-quiet" onClick={onOpen}>{value ? `Ganti ${noun}` : `Pilih ${noun}`}</button>
        {value && <button type="button" className="button button-quiet" onClick={onClear}>Lepas {noun}</button>}
      </div>
      {errors && <p className="mt-1.5 text-danger">{errors.join(' ')}</p>}
    </div>
  );
}

export const splitNames = (text: string) => text.split(',').map((name) => name.trim()).filter(Boolean);
/** Galat untuk satu isian dalam daftar datang sebagai "tags.0", jadi dikumpulkan menurut awalannya. */
export const errorsOf = (details: Record<string, string[]>, field: string) => {
  const found = Object.entries(details).filter(([key]) => key === field || key.startsWith(`${field}.`)).flatMap(([, value]) => value);
  return found.length ? found : undefined;
};
